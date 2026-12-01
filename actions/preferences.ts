"use server";

import { z } from "zod";
import { cookies } from "next/headers";
import { refresh } from "next/cache";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/dal";
import { LOCALE_COOKIE } from "@/lib/i18n";

const localeSchema = z.enum(["uz", "ru"]);

/** Tilni almashtirish: cookie'ga yoziladi, kirgan foydalanuvchida profilga ham saqlanadi. */
export async function setLocale(formData: FormData): Promise<void> {
  // 1) Zod
  const parsed = localeSchema.safeParse(formData.get("locale"));
  if (!parsed.success) return;
  const locale = parsed.data;

  // 2) Huquq: hamma uchun ochiq (mehmon ham). 3) Baza — faqat kirgan bo'lsa.
  (await cookies()).set(LOCALE_COOKIE, locale, {
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
    sameSite: "lax",
  });
  const user = await getCurrentUser();
  if (user) {
    await db.user.update({ where: { id: user.id }, data: { locale: locale === "ru" ? "RU" : "UZ" } });
  }
  refresh();
}
