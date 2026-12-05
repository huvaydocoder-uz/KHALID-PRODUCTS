"use server";

import bcrypt from "bcryptjs";
import { AuthError, CredentialsSignin } from "next-auth";
import { db } from "@/lib/db";
import { signIn, signOut } from "@/lib/auth";
import { getCurrentUser } from "@/lib/dal";
import { logAudit } from "@/lib/audit";
import {
  adminSetPasswordSchema,
  changePasswordSchema,
  loginSchema,
  profileSchema,
  registerSchema,
  safeRedirect,
} from "@/lib/validations/auth";
import { refresh } from "next/cache";
import type { ErrorKey } from "@/lib/i18n/dictionaries";
import { getAdminOrNull } from "@/lib/action-utils";
import { userActiveSchema, userIdSchema, userPricePermissionSchema, userRoleSchema } from "@/lib/validations/admin";

export type AuthFormState = {
  ok?: boolean;
  error?: ErrorKey;
  fieldErrors?: Partial<Record<string, ErrorKey>>;
  values?: { name?: string; email?: string; phone?: string };
};

/** Zod xatolarini { maydon: lug'at_kaliti } ko'rinishiga keltiradi. */
function toFieldErrors(issues: { path: PropertyKey[]; message: string }[]) {
  const out: Partial<Record<string, ErrorKey>> = {};
  for (const issue of issues) {
    const key = String(issue.path[0] ?? "form");
    out[key] ??= issue.message as ErrorKey;
  }
  return out;
}

const str = (fd: FormData, key: string) => {
  const v = fd.get(key);
  return typeof v === "string" ? v : "";
};

// ─────────────── Ro'yxatdan o'tish ───────────────
export async function registerUser(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  // 1) Zod
  const parsed = registerSchema.safeParse({
    name: str(formData, "name"),
    email: str(formData, "email"),
    phone: str(formData, "phone"),
    password: str(formData, "password"),
    confirm: str(formData, "confirm"),
  });
  const values = { name: str(formData, "name"), email: str(formData, "email"), phone: str(formData, "phone") };
  if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error.issues), values };

  // 2) Huquq: ro'yxatdan o'tish faqat mehmon (GUEST) uchun
  if (await getCurrentUser()) return { error: "generic", values };

  // 3) Baza
  const { name, email, phone, password } = parsed.data;
  const exists = await db.user.findUnique({ where: { email }, select: { id: true } });
  if (exists) return { fieldErrors: { email: "emailTaken" }, values };

  const passwordHash = await bcrypt.hash(password, 12);
  // isActive=false (sukut) — admin tasdiqlamaguncha kira olmaydi
  const user = await db.user.create({
    data: { name, email, phone, passwordHash },
    select: { id: true },
  });
  await logAudit({ userId: user.id, action: "CREATE", entity: "User", entityId: user.id, meta: { via: "register", status: "pending" } });
  return { ok: true };
}

// ─────────────── Kirish (email + parol) ───────────────
export async function loginWithCredentials(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const values = { email: str(formData, "email") };
  const parsed = loginSchema.safeParse({ email: str(formData, "email"), password: str(formData, "password") });
  if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error.issues), values };

  try {
    await signIn("credentials", {
      ...parsed.data,
      redirectTo: safeRedirect(formData.get("callbackUrl")),
    });
    return {};
  } catch (err) {
    if (err instanceof CredentialsSignin) {
      return { error: err.code === "blocked" ? "blocked" : err.code === "pending" ? "pending" : "credentials", values };
    }
    if (err instanceof AuthError) return { error: "generic", values };
    throw err; // muvaffaqiyatli redirect shu yerdan o'tadi
  }
}

// ─────────────── Google ───────────────
export async function loginWithGoogle(formData: FormData): Promise<void> {
  await signIn("google", { redirectTo: safeRedirect(formData.get("callbackUrl")) });
}

// ─────────────── Chiqish ───────────────
export async function logout(): Promise<void> {
  await signOut({ redirectTo: "/" });
}

// ─────────────── Profilni tahrirlash (ism, telefon) ───────────────
export async function updateProfile(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  const values = { name: str(formData, "name"), phone: str(formData, "phone") };
  // 1) Zod
  const parsed = profileSchema.safeParse(values);
  if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error.issues), values };
  // 2) Huquq: faqat o'z profili
  const user = await getCurrentUser();
  if (!user) return { error: "loginRequired", values };
  // 3) Baza
  await db.user.update({ where: { id: user.id }, data: parsed.data });
  await logAudit({ userId: user.id, action: "UPDATE", entity: "User", entityId: user.id, meta: { fields: ["name", "phone"] } });
  refresh();
  return { ok: true, values };
}

// ═══════════════ ADMIN: foydalanuvchilarni boshqarish ═══════════════

/** Rol berish/olish. O'zini o'zgartira olmaydi; oxirgi faol admin qoladi. */
export async function setUserRole(input: { id: string; role: "USER" | "ADMIN" }): Promise<AuthFormState> {
  // 1) Zod
  const parsed = userRoleSchema.safeParse(input);
  if (!parsed.success) return { error: "validation" };
  // 2) Huquq
  const admin = await getAdminOrNull();
  if (!admin) return { error: "forbidden" };
  if (parsed.data.id === admin.id) return { error: "selfAction" };
  // 3) Baza
  const target = await db.user.findUnique({ where: { id: parsed.data.id }, select: { id: true, role: true, email: true } });
  if (!target) return { error: "notFound" };
  if (target.role === parsed.data.role) return { ok: true };
  if (target.role === "ADMIN" && (await db.user.count({ where: { role: "ADMIN", isActive: true } })) <= 1) {
    return { error: "lastAdmin" };
  }
  await db.user.update({ where: { id: target.id }, data: { role: parsed.data.role } });
  await logAudit({
    userId: admin.id,
    action: "ROLE_CHANGE",
    entity: "User",
    entityId: target.id,
    meta: { email: target.email, from: target.role, to: parsed.data.role },
  });
  refresh();
  return { ok: true };
}

/** Bloklash / blokdan chiqarish. Bloklangan foydalanuvchi keyingi so'rovdayoq tizimdan uziladi (DAL). */
export async function setUserActive(input: { id: string; isActive: boolean }): Promise<AuthFormState> {
  const parsed = userActiveSchema.safeParse(input);
  if (!parsed.success) return { error: "validation" };

  const admin = await getAdminOrNull();
  if (!admin) return { error: "forbidden" };
  if (parsed.data.id === admin.id) return { error: "selfAction" };

  const target = await db.user.findUnique({ where: { id: parsed.data.id }, select: { id: true, role: true, isActive: true, email: true, approvedAt: true } });
  if (!target) return { error: "notFound" };
  if (!parsed.data.isActive && target.role === "ADMIN" && (await db.user.count({ where: { role: "ADMIN", isActive: true } })) <= 1) {
    return { error: "lastAdmin" };
  }
  const approving = parsed.data.isActive && !target.approvedAt;
  await db.user.update({
    where: { id: target.id },
    data: { isActive: parsed.data.isActive, ...(approving ? { approvedAt: new Date() } : {}) },
  });
  await logAudit({
    userId: admin.id,
    action: "UPDATE",
    entity: "User",
    entityId: target.id,
    meta: { email: target.email, isActive: { from: target.isActive, to: parsed.data.isActive }, ...(approving ? { approved: true } : {}) },
  });
  refresh();
  return { ok: true };
}

/** Tasdiqlanmagan arizani rad etish = hisobni o'chirish (faqat hali tasdiqlanmagan, hisob-kitobi yo'q bo'lsa). */
export async function rejectPendingUser(input: { id: string }): Promise<AuthFormState> {
  const parsed = userIdSchema.safeParse(input);
  if (!parsed.success) return { error: "validation" };

  const admin = await getAdminOrNull();
  if (!admin) return { error: "forbidden" };

  const target = await db.user.findUnique({
    where: { id: parsed.data.id },
    select: { id: true, email: true, approvedAt: true, isActive: true, _count: { select: { calculations: true } } },
  });
  if (!target) return { error: "notFound" };
  if (target.approvedAt || target.isActive || target._count.calculations > 0) return { error: "forbidden" };

  await db.user.delete({ where: { id: target.id } }); // accounts/sessions Cascade bilan o'chadi
  await logAudit({ userId: admin.id, action: "DELETE", entity: "User", entityId: target.id, meta: { email: target.email, reason: "rejected" } });
  refresh();
  return { ok: true };
}

/**
 * Foydalanuvchini butunlay o'chirish (admin).
 * Himoyalar: o'zini o'chira olmaydi; oxirgi faol admin o'chmaydi.
 * Uning hisob-kitoblari ham o'chadi (Cascade); audit yozuvlari saqlanadi (userId → NULL).
 */
export async function deleteUser(input: { id: string }): Promise<AuthFormState> {
  // 1) Zod
  const parsed = userIdSchema.safeParse(input);
  if (!parsed.success) return { error: "validation" };
  // 2) Huquq
  const admin = await getAdminOrNull();
  if (!admin) return { error: "forbidden" };
  if (parsed.data.id === admin.id) return { error: "selfAction" };
  // 3) Baza
  const target = await db.user.findUnique({
    where: { id: parsed.data.id },
    select: { id: true, email: true, role: true, isActive: true, _count: { select: { calculations: true } } },
  });
  if (!target) return { error: "notFound" };
  if (target.role === "ADMIN" && target.isActive && (await db.user.count({ where: { role: "ADMIN", isActive: true } })) <= 1) {
    return { error: "lastAdmin" };
  }

  await db.user.delete({ where: { id: target.id } });
  await logAudit({
    userId: admin.id,
    action: "DELETE",
    entity: "User",
    entityId: target.id,
    meta: { email: target.email, role: target.role, calculationsDeleted: target._count.calculations },
  });
  refresh();
  return { ok: true };
}

// ═══════════════ PAROL ═══════════════

/**
 * ADMIN: foydalanuvchiga yangi parol berish ("parolni unutdim" holati).
 * O'z parolini admin kabinet orqali o'zgartiradi. Parol audit'ga YOZILMAYDI.
 */
export async function adminSetPassword(input: { id: string; password: string }): Promise<AuthFormState> {
  // 1) Zod
  const parsed = adminSetPasswordSchema.safeParse(input);
  if (!parsed.success) return { error: (parsed.error.issues[0]?.message as ErrorKey) ?? "validation" };
  // 2) Huquq
  const admin = await getAdminOrNull();
  if (!admin) return { error: "forbidden" };
  if (parsed.data.id === admin.id) return { error: "selfAction" };
  // 3) Baza
  const target = await db.user.findUnique({ where: { id: parsed.data.id }, select: { id: true, email: true } });
  if (!target) return { error: "notFound" };

  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  await db.user.update({ where: { id: target.id }, data: { passwordHash } });
  await logAudit({ userId: admin.id, action: "UPDATE", entity: "User", entityId: target.id, meta: { email: target.email, field: "password", by: "admin" } });
  return { ok: true };
}

/** Foydalanuvchi o'z parolini o'zgartiradi (kabinet). */
export async function changeOwnPassword(_prev: AuthFormState, formData: FormData): Promise<AuthFormState> {
  // 1) Zod
  const parsed = changePasswordSchema.safeParse({
    current: str(formData, "current"),
    password: str(formData, "password"),
    confirm: str(formData, "confirm"),
  });
  if (!parsed.success) return { fieldErrors: toFieldErrors(parsed.error.issues) };
  // 2) Huquq: faqat o'zi
  const user = await getCurrentUser();
  if (!user) return { error: "loginRequired" };
  // 3) Baza
  const row = await db.user.findUnique({ where: { id: user.id }, select: { passwordHash: true } });
  if (row?.passwordHash) {
    const ok = await bcrypt.compare(parsed.data.current, row.passwordHash);
    if (!ok) return { fieldErrors: { current: "currentPasswordWrong" } };
  }
  const passwordHash = await bcrypt.hash(parsed.data.password, 12);
  await db.user.update({ where: { id: user.id }, data: { passwordHash } });
  await logAudit({ userId: user.id, action: "UPDATE", entity: "User", entityId: user.id, meta: { field: "password", by: "self" } });
  return { ok: true };
}

/** ADMIN: foydalanuvchiga kalkulyatorda narxni joyida o'zgartirish huquqini berish / olish. */
export async function setUserPricePermission(input: { id: string; allow: boolean }): Promise<AuthFormState> {
  // 1) Zod
  const parsed = userPricePermissionSchema.safeParse(input);
  if (!parsed.success) return { error: "validation" };
  // 2) Huquq
  const admin = await getAdminOrNull();
  if (!admin) return { error: "forbidden" };
  // 3) Baza
  const target = await db.user.findUnique({ where: { id: parsed.data.id }, select: { id: true, email: true, role: true, canEditPrices: true } });
  if (!target) return { error: "notFound" };
  if (target.canEditPrices === parsed.data.allow) return { ok: true };

  await db.user.update({ where: { id: target.id }, data: { canEditPrices: parsed.data.allow } });
  await logAudit({
    userId: admin.id,
    action: "UPDATE",
    entity: "User",
    entityId: target.id,
    meta: { email: target.email, canEditPrices: { from: target.canEditPrices, to: parsed.data.allow } },
  });
  refresh();
  return { ok: true };
}
