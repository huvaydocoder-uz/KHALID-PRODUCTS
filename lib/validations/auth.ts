import { z } from "zod";

// Xato matnlari — lug'at kalitlari (lib/i18n/dictionaries.ts → errors).
// Shunda bitta sxema ham UZ, ham RU tilida to'g'ri xabar beradi.

const email = z.string().trim().toLowerCase().pipe(z.email("emailInvalid"));

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "passwordRequired").max(72, "passwordLong"),
});

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "nameShort").max(80, "nameLong"),
    email,
    phone: z
      .string()
      .trim()
      .max(20, "phoneInvalid")
      .regex(/^$|^\+?[0-9\s()-]{7,20}$/, "phoneInvalid")
      .transform((v) => (v === "" ? null : v)),
    password: z.string().min(8, "passwordShort").max(72, "passwordLong"),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, { path: ["confirm"], message: "passwordMismatch" });

export const profileSchema = z.object({
  name: z.string().trim().min(2, "nameShort").max(80, "nameLong"),
  phone: z
    .string()
    .trim()
    .max(20, "phoneInvalid")
    .regex(/^$|^\+?[0-9\s()-]{7,20}$/, "phoneInvalid")
    .transform((v) => (v === "" ? null : v)),
});

const newPassword = z.string().min(8, "passwordShort").max(72, "passwordLong");

/** Admin boshqa foydalanuvchiga yangi parol beradi */
export const adminSetPasswordSchema = z.object({
  id: z.string().trim().min(1).max(40),
  password: newPassword,
});

/** Foydalanuvchi o'z parolini o'zgartiradi (joriy parol — Google orqali kirganlarda bo'lmasligi mumkin) */
export const changePasswordSchema = z
  .object({
    current: z.string().max(72, "passwordLong"),
    password: newPassword,
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, { path: ["confirm"], message: "passwordMismatch" });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;

/** Faqat ichki sahifaga qaytarish (open-redirect'dan himoya). */
export function safeRedirect(input: unknown, fallback = "/cabinet"): string {
  if (typeof input !== "string") return fallback;
  let value = input;
  // Proxy to'liq URL beradi (http://host/admin) — faqat yo'l qismini olamiz, host tashlab yuboriladi
  if (/^https?:\/\//i.test(value)) {
    try {
      const u = new URL(value);
      value = u.pathname + u.search;
    } catch {
      return fallback;
    }
  }
  if (!value.startsWith("/") || value.startsWith("//") || value.startsWith("/\\")) return fallback;
  return value;
}
