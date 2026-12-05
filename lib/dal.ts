import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

// Data Access Layer: "kim bu foydalanuvchi va unga ruxsat bormi?" degan savolga
// yagona, ishonchli javob. Rol va bloklash holati har safar BAZADAN o'qiladi,
// shuning uchun admin rolni o'zgartirsa yoki bloklasa — darhol kuchga kiradi.

export type CurrentUser = {
  id: string;
  name: string | null;
  email: string;
  image: string | null;
  phone: string | null;
  role: "USER" | "ADMIN";
  /** Kalkulyatorda narxni joyida o'zgartira oladimi (ADMIN — doim) */
  canEditPrices: boolean;
};

export const getCurrentUser = cache(async (): Promise<CurrentUser | null> => {
  // Sessiya — har doim so'rov vaqtidagi ma'lumot. Auth.js ichida crypto (CSRF) ishlatiladi,
  // shuning uchun prerender'ni shu yerda to'xtatamiz.
  await connection();
  const session = await auth();
  const id = session?.user?.id;
  if (!id) return null;
  const user = await db.user.findUnique({
    where: { id },
    select: { id: true, name: true, email: true, image: true, phone: true, role: true, isActive: true, canEditPrices: true },
  });
  if (!user || !user.isActive) return null;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    image: user.image,
    phone: user.phone,
    role: user.role,
    canEditPrices: user.role === "ADMIN" || user.canEditPrices,
  };
});

/** Kirmagan bo'lsa — /login ga yo'naltiradi. */
export async function requireUser(callbackUrl = "/cabinet"): Promise<CurrentUser> {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`);
  return user;
}

/** Admin bo'lmasa — kabinetga qaytaradi. */
export async function requireAdmin(callbackUrl = "/admin"): Promise<CurrentUser> {
  const user = await requireUser(callbackUrl);
  if (user.role !== "ADMIN") redirect("/cabinet?denied=admin");
  return user;
}

/**
 * Sessiyasi bor, lekin faol bo'lmagan hisob holati (masalan, Google orqali yangi ro'yxatdan o'tgan):
 * "pending" — admin hali tasdiqlamagan, "blocked" — bloklangan, null — muammo yo'q yoki sessiya yo'q.
 */
export async function getSessionAccountStatus(): Promise<"pending" | "blocked" | null> {
  await connection();
  const session = await auth();
  const id = session?.user?.id;
  if (!id) return null;
  const user = await db.user.findUnique({ where: { id }, select: { isActive: true, approvedAt: true } });
  if (!user || user.isActive) return null;
  return user.approvedAt ? "blocked" : "pending";
}

/** Foydalanuvchida parol bormi (Google orqali kirganlarda bo'lmasligi mumkin). */
export async function currentUserHasPassword(userId: string): Promise<boolean> {
  const row = await db.user.findUnique({ where: { id: userId }, select: { passwordHash: true } });
  return Boolean(row?.passwordHash);
}
