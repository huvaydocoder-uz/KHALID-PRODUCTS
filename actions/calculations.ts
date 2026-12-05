"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { getCurrentUser, type CurrentUser } from "@/lib/dal";
import { logAudit } from "@/lib/audit";
import { getUsdRate } from "@/lib/rates";
import { priceLine, sumLines, type PriceOverride } from "@/lib/pricing";
import type { ErrorKey } from "@/lib/i18n/dictionaries";
import {
  deleteCalculationSchema,
  saveCalculationSchema,
  updateCalculationInfoSchema,
  updateCalculationStatusSchema,
  type SaveCalculationInput,
} from "@/lib/validations/calculation";

export type ActionResult<T = undefined> =
  | ({ ok: true } & (T extends undefined ? object : { data: T }))
  | { ok: false; error: ErrorKey; fieldErrors?: Partial<Record<string, ErrorKey>> };

function fieldErrors(issues: { path: PropertyKey[]; message: string }[]) {
  const out: Partial<Record<string, ErrorKey>> = {};
  for (const i of issues) out[String(i.path[0] ?? "form")] ??= (i.message.length < 40 ? i.message : "validation") as ErrorKey;
  return out;
}

/** Hisob-kitobni faqat egasi yoki ADMIN o'zgartira oladi. Boshqalar uchun "topilmadi". */
async function findOwned(id: string, user: CurrentUser) {
  const calc = await db.calculation.findUnique({ where: { id }, select: { id: true, userId: true, status: true, number: true } });
  if (!calc) return null;
  if (calc.userId !== user.id && user.role !== "ADMIN") return null;
  return calc;
}

// ─────────────── Kalkulyatordan saqlash ───────────────
export async function saveCalculation(
  input: SaveCalculationInput
): Promise<ActionResult<{ id: string; number: number }>> {
  // 1) Zod
  const parsed = saveCalculationSchema.safeParse(input);
  if (!parsed.success) {
    const fe = fieldErrors(parsed.error.issues);
    return { ok: false, error: fe.items ?? "validation", fieldErrors: fe };
  }
  // 2) Huquq
  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "loginRequired" };

  // 3) Baza: katalog narxi, nomlar va KURS faqat serverda olinadi (brauzerdagi qiymatlarga ishonilmaydi)
  const { items, customerName, customerPhone, note, locale } = parsed.data;
  const merged = new Map<string, number>();
  const overrides = new Map<string, PriceOverride>();
  for (const it of items) {
    merged.set(it.productId, (merged.get(it.productId) ?? 0) + it.quantity);
    // Narxni o'zgartirish huquqi bo'lmasa — yuborilgan narx jimgina e'tiborsiz qoldiriladi
    if (it.priceOverride && user.canEditPrices) overrides.set(it.productId, it.priceOverride);
  }

  const [products, rateInfo] = await Promise.all([
    db.product.findMany({
      where: { id: { in: [...merged.keys()] } },
      select: {
        id: true, nameUz: true, nameRu: true, size: true, unit: true, price: true, priceCurrency: true,
        sortOrder: true, category: { select: { sortOrder: true } },
      },
      orderBy: [{ category: { sortOrder: "asc" } }, { sortOrder: "asc" }],
    }),
    getUsdRate(),
  ]);
  if (products.length === 0) return { ok: false, error: "emptyItems" };
  const rate = rateInfo?.rate ?? null;

  const rows = products.map((p, i) => {
    const quantity = Math.round(merged.get(p.id)! * 1000) / 1000;
    const priced = priceLine({ price: Number(p.price), priceCurrency: p.priceCurrency }, quantity, rate, overrides.get(p.id));
    return {
      productId: p.id,
      nameUz: p.nameUz,
      nameRu: p.nameRu,
      size: p.size,
      unit: p.unit,
      quantity,
      unitPrice: priced.unitUzs ?? 0,
      lineTotal: priced.sumUzs ?? 0,
      unitPriceUsd: priced.unitUsd,
      lineTotalUsd: priced.sumUsd,
      priceOverridden: priced.overridden,
      basePrice: priced.baseUzs,
      priceCurrency: priced.currency,
      sortOrder: i,
    };
  });
  const totals = sumLines(rows.map((r) => ({ sumUzs: r.lineTotal, sumUsd: r.lineTotalUsd })));
  const total = totals.uzs;
  const overriddenCount = rows.filter((r) => r.priceOverridden).length;

  const calc = await db.calculation.create({
    data: {
      userId: user.id,
      customerName,
      customerPhone,
      note,
      locale: locale === "ru" ? "RU" : "UZ",
      total,
      totalUsd: rate ? totals.usd : null,
      usdRate: rate,
      rateDate: rateInfo ? new Date(rateInfo.date) : null,
      items: { create: rows },
    },
    select: { id: true, number: true },
  });
  await logAudit({
    userId: user.id,
    action: "CREATE",
    entity: "Calculation",
    entityId: calc.id,
    meta: { number: calc.number, items: rows.length, total, totalUsd: rate ? totals.usd : null, usdRate: rate, overriddenCount },
  });
  return { ok: true, data: calc };
}

// ─────────────── Mijoz ma'lumoti / izohni tahrirlash ───────────────
export async function updateCalculationInfo(
  input: { id: string; customerName?: string; customerPhone?: string; note?: string }
): Promise<ActionResult> {
  const parsed = updateCalculationInfoSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "validation", fieldErrors: fieldErrors(parsed.error.issues) };

  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "loginRequired" };
  const calc = await findOwned(parsed.data.id, user);
  if (!calc) return { ok: false, error: "notFound" };

  const { id, ...data } = parsed.data;
  await db.calculation.update({ where: { id }, data });
  await logAudit({ userId: user.id, action: "UPDATE", entity: "Calculation", entityId: id, meta: { fields: Object.keys(data) } });
  refresh();
  return { ok: true };
}

// ─────────────── Holatni o'zgartirish ───────────────
export async function updateCalculationStatus(input: { id: string; status: string }): Promise<ActionResult> {
  const parsed = updateCalculationStatusSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "validation" };

  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "loginRequired" };
  const calc = await findOwned(parsed.data.id, user);
  if (!calc) return { ok: false, error: "notFound" };
  if (calc.status === parsed.data.status) return { ok: true };

  await db.calculation.update({ where: { id: calc.id }, data: { status: parsed.data.status } });
  await logAudit({
    userId: user.id,
    action: "UPDATE",
    entity: "Calculation",
    entityId: calc.id,
    meta: { status: { from: calc.status, to: parsed.data.status } },
  });
  refresh();
  return { ok: true };
}

// ─────────────── O'chirish ───────────────
export async function deleteCalculation(input: { id: string }): Promise<ActionResult> {
  const parsed = deleteCalculationSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "validation" };

  const user = await getCurrentUser();
  if (!user) return { ok: false, error: "loginRequired" };
  const calc = await findOwned(parsed.data.id, user);
  if (!calc) return { ok: false, error: "notFound" };

  await db.calculation.delete({ where: { id: calc.id } }); // qatorlar Cascade bilan o'chadi
  await logAudit({ userId: user.id, action: "DELETE", entity: "Calculation", entityId: calc.id, meta: { number: calc.number } });
  redirect("/cabinet/calculations?deleted=1");
}
