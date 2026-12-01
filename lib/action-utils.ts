import "server-only";
import { getCurrentUser, type CurrentUser } from "@/lib/dal";
import type { ErrorKey } from "@/lib/i18n/dictionaries";

/** Server Action'lar uchun umumiy natija turi (forma + useActionState bilan mos). */
export type FormResult = {
  ok?: boolean;
  error?: ErrorKey;
  fieldErrors?: Partial<Record<string, ErrorKey>>;
  /** Xato bo'lsa forma qiymatlari qaytariladi, foydalanuvchi qayta yozmasin */
  values?: Record<string, string>;
};

/** Zod xatolarini { maydon: lug'at_kaliti } ko'rinishiga keltiradi. */
export function toFieldErrors(issues: { path: PropertyKey[]; message: string }[]) {
  const out: Partial<Record<string, ErrorKey>> = {};
  for (const i of issues) {
    const key = String(i.path[0] ?? "form");
    // Zod'ning standart (inglizcha) xabarlari o'rniga umumiy kalit
    out[key] ??= (/^[a-zA-Z]+$/.test(i.message) && i.message.length < 30 ? i.message : "validation") as ErrorKey;
  }
  return out;
}

export function formValues(fd: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of fd.entries()) if (typeof v === "string" && !k.startsWith("$")) out[k] = v;
  return out;
}

/**
 * Admin huquqi: bazadan o'qilgan rol bo'yicha (JWT'ga ishonilmaydi).
 * Har bir admin Server Action'ida Zod'dan keyin birinchi bo'lib chaqiriladi.
 */
export async function getAdminOrNull(): Promise<CurrentUser | null> {
  const user = await getCurrentUser();
  return user?.role === "ADMIN" ? user : null;
}
