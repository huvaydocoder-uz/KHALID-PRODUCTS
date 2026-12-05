import { z } from "zod";

// Xato matnlari — lug'at kalitlari (errors.*)

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max, "tooLong")
    .optional()
    .transform((v) => (v ? v : null));

const phone = z
  .string()
  .trim()
  .max(20, "phoneInvalid")
  .regex(/^$|^\+?[0-9\s()-]{7,20}$/, "phoneInvalid")
  .optional()
  .transform((v) => (v ? v : null));

export const calculationStatusSchema = z.enum(["DRAFT", "SENT", "CONFIRMED", "CANCELLED"]);

const id = z.string().trim().min(1).max(40);

/**
 * Kalkulyatordan saqlash. Klient FAQAT mahsulot ID va miqdorni yuboradi —
 * narx, nom va summa serverda bazadan olinadi (narxni soxtalashtirib bo'lmaydi).
 */
export const saveCalculationSchema = z.object({
  customerName: optionalText(120),
  customerPhone: phone,
  note: optionalText(1000),
  locale: z.enum(["uz", "ru"]),
  items: z
    .array(
      z.object({
        productId: id,
        quantity: z.number().positive().max(1_000_000_000).finite(),
        /** Narxni joyida o'zgartirish — faqat ruxsati borlar uchun qabul qilinadi (server tekshiradi) */
        priceOverride: z
          .object({
            amount: z.number().positive().max(1_000_000_000_000).finite(),
            currency: z.enum(["UZS", "USD"]),
          })
          .optional(),
      })
    )
    .min(1, "emptyItems")
    .max(500, "validation"),
});

export const updateCalculationInfoSchema = z.object({
  id,
  customerName: optionalText(120),
  customerPhone: phone,
  note: optionalText(1000),
});

export const updateCalculationStatusSchema = z.object({ id, status: calculationStatusSchema });

export const deleteCalculationSchema = z.object({ id });

export const calculationListSchema = z.object({
  q: z.string().trim().max(80).optional().catch(undefined),
  status: calculationStatusSchema.optional().catch(undefined),
  page: z.coerce.number().int().min(1).max(10_000).optional().catch(1),
});

export type SaveCalculationInput = z.input<typeof saveCalculationSchema>;
