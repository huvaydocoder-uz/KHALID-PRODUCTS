"use server";

import { refresh, updateTag } from "next/cache";
import { db } from "@/lib/db";
import { Prisma } from "@/lib/generated/prisma/client";
import { CATALOG_TAG } from "@/lib/catalog";
import { logAudit } from "@/lib/audit";
import { formValues, getAdminOrNull, toFieldErrors, type FormResult } from "@/lib/action-utils";
import { categorySchema, categoryUpdateSchema, idSchema } from "@/lib/validations/admin";

const isUniqueError = (e: unknown) => e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002";

function afterChange() {
  updateTag(CATALOG_TAG); // kalkulyator darhol yangi bo'limlarni ko'radi
  refresh();
}

// ─────────────── Yaratish ───────────────
export async function createCategory(_prev: FormResult, formData: FormData): Promise<FormResult> {
  const values = formValues(formData);
  // 1) Zod
  const parsed = categorySchema.safeParse(values);
  if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error.issues), values };
  // 2) Huquq
  const admin = await getAdminOrNull();
  if (!admin) return { error: "forbidden", values };
  // 3) Baza
  try {
    const cat = await db.category.create({ data: parsed.data, select: { id: true } });
    await logAudit({ userId: admin.id, action: "CREATE", entity: "Category", entityId: cat.id, meta: parsed.data });
  } catch (e) {
    if (isUniqueError(e)) return { fieldErrors: { slug: "slugTaken" }, values };
    throw e;
  }
  afterChange();
  return { ok: true };
}

// ─────────────── Tahrirlash ───────────────
export async function updateCategory(_prev: FormResult, formData: FormData): Promise<FormResult> {
  const values = formValues(formData);
  const parsed = categoryUpdateSchema.safeParse(values);
  if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error.issues), values };

  const admin = await getAdminOrNull();
  if (!admin) return { error: "forbidden", values };

  const { id, ...data } = parsed.data;
  const before = await db.category.findUnique({ where: { id } });
  if (!before) return { error: "notFound", values };
  try {
    await db.category.update({ where: { id }, data });
  } catch (e) {
    if (isUniqueError(e)) return { fieldErrors: { slug: "slugTaken" }, values };
    throw e;
  }
  await logAudit({
    userId: admin.id,
    action: "UPDATE",
    entity: "Category",
    entityId: id,
    meta: { before: { nameUz: before.nameUz, slug: before.slug, isActive: before.isActive }, after: data },
  });
  afterChange();
  return { ok: true };
}

// ─────────────── O'chirish (faqat bo'sh bo'lim) ───────────────
export async function deleteCategory(input: { id: string }): Promise<FormResult> {
  const parsed = idSchema.safeParse(input);
  if (!parsed.success) return { error: "validation" };

  const admin = await getAdminOrNull();
  if (!admin) return { error: "forbidden" };

  const cat = await db.category.findUnique({
    where: { id: parsed.data.id },
    select: { id: true, nameUz: true, slug: true, _count: { select: { products: true } } },
  });
  if (!cat) return { error: "notFound" };
  if (cat._count.products > 0) return { error: "categoryHasProducts" };

  await db.category.delete({ where: { id: cat.id } });
  await logAudit({ userId: admin.id, action: "DELETE", entity: "Category", entityId: cat.id, meta: { nameUz: cat.nameUz, slug: cat.slug } });
  afterChange();
  return { ok: true };
}
