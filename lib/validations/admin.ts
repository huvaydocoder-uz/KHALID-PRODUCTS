import { z } from "zod";

// Admin formalari uchun Zod sxemalari. Xato matnlari — lug'at kalitlari (errors.*).

const id = z.string().trim().min(1).max(40);

/** "12 500,5" → 12500.5; "" → null */
const decimalOrNull = (max: number) =>
  z.preprocess(
    (v) => {
      if (v === null || v === undefined) return null;
      const s = String(v).replace(/\s/g, "").replace(",", ".");
      return s === "" ? null : Number(s);
    },
    z.number({ error: "numberInvalid" }).min(0, "numberInvalid").max(max, "numberInvalid").finite("numberInvalid").nullable()
  );

const checkbox = z.preprocess((v) => v === "on" || v === "true" || v === true, z.boolean());

const text = (max: number) => z.string().trim().min(1, "required").max(max, "tooLong");
const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, "tooLong")
    .optional()
    .transform((v) => (v ? v : null));

export const UNITS = ["METR", "DONA", "KG", "TONNA", "LIST", "PACHKA", "M2", "KOMPLEKT"] as const;

// ── Bo'limlar
export const categorySchema = z.object({
  nameUz: text(80),
  nameRu: text(80),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .min(2, "slugInvalid")
    .max(60, "slugInvalid")
    .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "slugInvalid"),
  sortOrder: z.coerce.number({ error: "numberInvalid" }).int("numberInvalid").min(0).max(100_000),
  isActive: checkbox,
});
export const categoryUpdateSchema = categorySchema.extend({ id });

// ── Mahsulotlar
export const productSchema = z.object({
  categoryId: id,
  nameUz: text(120),
  nameRu: text(120),
  size: optionalText(60),
  unit: z.enum(UNITS),
  price: decimalOrNull(1_000_000_000_000).transform((v) => v ?? 0),
  priceCurrency: z.enum(["UZS", "USD"]).catch("UZS"),
  stock: decimalOrNull(1_000_000_000),
  note: optionalText(200),
  sortOrder: z.coerce.number({ error: "numberInvalid" }).int("numberInvalid").min(0).max(1_000_000),
  isAvailable: checkbox,
});
export const productUpdateSchema = productSchema.extend({ id });

/** Jadvalda tezkor tahrir: faqat bitta maydon */
export const productQuickSchema = z.discriminatedUnion("field", [
  z.object({ id, field: z.literal("price"), value: decimalOrNull(1_000_000_000_000).transform((v) => v ?? 0) }),
  z.object({ id, field: z.literal("stock"), value: decimalOrNull(1_000_000_000) }),
  z.object({ id, field: z.literal("isAvailable"), value: z.boolean() }),
  z.object({ id, field: z.literal("priceCurrency"), value: z.enum(["UZS", "USD"]) }),
]);

export const idSchema = z.object({ id });

// ── Foydalanuvchilar
export const userRoleSchema = z.object({ id, role: z.enum(["USER", "ADMIN"]) });
export const userActiveSchema = z.object({ id, isActive: z.boolean() });
export const userIdSchema = z.object({ id });
export const userPricePermissionSchema = z.object({ id, allow: z.boolean() });

// ── Ro'yxat filtrlari (URL)
export const adminListSchema = z.object({
  q: z.string().trim().max(80).optional().catch(undefined),
  category: z.string().trim().max(40).optional().catch(undefined),
  noPrice: z.literal("1").optional().catch(undefined),
  status: z.enum(["DRAFT", "SENT", "CONFIRMED", "CANCELLED"]).optional().catch(undefined),
  entity: z.enum(["Product", "Category", "User", "Calculation"]).optional().catch(undefined),
  pending: z.literal("1").optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(10_000).optional().catch(1),
});

/** "Profil truba" → "profil-truba" (o'zbek apostroflari olib tashlanadi) */
export function slugify(s: string): string {
  return s
    .toLowerCase()
    .replace(/[ʻʼ'`‘’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}
