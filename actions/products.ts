"use server";

import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { CATALOG_TAG } from "@/lib/catalog";
import { logAudit } from "@/lib/audit";
import { formValues, getAdminOrNull, toFieldErrors, type FormResult } from "@/lib/action-utils";
import { idSchema, productQuickSchema, productSchema, productUpdateSchema } from "@/lib/validations/admin";

function afterChange() {
  updateTag(CATALOG_TAG); // kalkulyatorda yangi narx darhol ko'rinadi
  refresh();
}

const snapshot = (p: {
  price: unknown;
  priceCurrency?: string;
  stock: unknown;
  nameUz: string;
  size: string | null;
  isAvailable: boolean;
}) => ({
  priceCurrency: p.priceCurrency ?? "UZS",
  nameUz: p.nameUz,
  size: p.size,
  price: p.price === null ? null : Number(p.price),
  stock: p.stock === null ? null : Number(p.stock),
  isAvailable: p.isAvailable,
});

// ─────────────── Yaratish ───────────────
export async function createProduct(_prev: FormResult, formData: FormData): Promise<FormResult> {
  const values = formValues(formData);
  // 1) Zod
  const parsed = productSchema.safeParse(values);
  if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error.issues), values };
  // 2) Huquq
  const admin = await getAdminOrNull();
  if (!admin) return { error: "forbidden", values };
  // 3) Baza
  const category = await db.category.findUnique({ where: { id: parsed.data.categoryId }, select: { id: true } });
  if (!category) return { fieldErrors: { categoryId: "required" }, values };

  const product = await db.product.create({ data: parsed.data, select: { id: true } });
  await logAudit({ userId: admin.id, action: "CREATE", entity: "Product", entityId: product.id, meta: { ...parsed.data } });
  afterChange();
  redirect(`/admin/products?created=${product.id}`);
}

// ─────────────── To'liq tahrirlash ───────────────
export async function updateProduct(_prev: FormResult, formData: FormData): Promise<FormResult> {
  const values = formValues(formData);
  const parsed = productUpdateSchema.safeParse(values);
  if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error.issues), values };

  const admin = await getAdminOrNull();
  if (!admin) return { error: "forbidden", values };

  const { id, ...data } = parsed.data;
  const before = await db.product.findUnique({ where: { id } });
  if (!before) return { error: "notFound", values };
  const category = await db.category.findUnique({ where: { id: data.categoryId }, select: { id: true } });
  if (!category) return { fieldErrors: { categoryId: "required" }, values };

  await db.product.update({ where: { id }, data });
  await logAudit({ userId: admin.id, action: "UPDATE", entity: "Product", entityId: id, meta: { before: snapshot(before), after: data } });
  afterChange();
  return { ok: true };
}

// ─────────────── Jadvalda tezkor tahrir (narx / qoldiq / mavjudlik) ───────────────
export async function quickUpdateProduct(input: { id: string; field: string; value: unknown }): Promise<FormResult> {
  const parsed = productQuickSchema.safeParse(input);
  if (!parsed.success) return { error: "numberInvalid" };

  const admin = await getAdminOrNull();
  if (!admin) return { error: "forbidden" };

  const { id, field, value } = parsed.data;
  const before = await db.product.findUnique({ where: { id }, select: { price: true, priceCurrency: true, stock: true, isAvailable: true, nameUz: true, size: true } });
  if (!before) return { error: "notFound" };

  await db.product.update({ where: { id }, data: { [field]: value } });
  await logAudit({
    userId: admin.id,
    action: "UPDATE",
    entity: "Product",
    entityId: id,
    meta: { field, from: snapshot(before)[field], to: value, product: `${before.nameUz} ${before.size ?? ""}`.trim() },
  });
  afterChange();
  return { ok: true };
}

// ─────────────── O'chirish ───────────────
export async function deleteProduct(input: { id: string }): Promise<FormResult> {
  const parsed = idSchema.safeParse(input);
  if (!parsed.success) return { error: "validation" };

  const admin = await getAdminOrNull();
  if (!admin) return { error: "forbidden" };

  const product = await db.product.findUnique({ where: { id: parsed.data.id } });
  if (!product) return { error: "notFound" };

  // Hisob-kitob qatorlarida productId → NULL bo'ladi (SetNull), nom va narx "snapshot" saqlanadi
  await db.product.delete({ where: { id: product.id } });
  await logAudit({ userId: admin.id, action: "DELETE", entity: "Product", entityId: product.id, meta: snapshot(product) });
  afterChange();
  return { ok: true };
}
