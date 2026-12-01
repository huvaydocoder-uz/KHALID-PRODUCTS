import "server-only";
import { cookies } from "next/headers";
import { dictionaries, type Dictionary } from "./dictionaries";

export const LOCALES = ["uz", "ru"] as const;
export type AppLocale = (typeof LOCALES)[number];
export const LOCALE_COOKIE = "km_locale";

export function isLocale(value: unknown): value is AppLocale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/** Tanlangan til cookie'dan o'qiladi (sukut bo'yicha — o'zbekcha). */
export async function getLocale(): Promise<AppLocale> {
  const value = (await cookies()).get(LOCALE_COOKIE)?.value;
  return isLocale(value) ? value : "uz";
}

export async function getDictionary(): Promise<{ locale: AppLocale; t: Dictionary }> {
  const locale = await getLocale();
  return { locale, t: dictionaries[locale] };
}
