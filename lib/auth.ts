import "server-only";
import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import { PrismaAdapter } from "@auth/prisma-adapter";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { authConfig } from "@/lib/auth.config";
import { loginSchema } from "@/lib/validations/auth";
import { logAudit } from "@/lib/audit";

/** Bloklangan foydalanuvchi — login formasi buni alohida xabar bilan ko'rsatadi. */
class BlockedError extends CredentialsSignin {
  code = "blocked";
}
/** Ro'yxatdan o'tgan, lekin admin hali tasdiqlamagan foydalanuvchi. */
class PendingError extends CredentialsSignin {
  code = "pending";
}

/** Faol bo'lmagan hisob: tasdiqlanmagan (pending) yoki bloklangan. */
export const inactiveReason = (u: { approvedAt: Date | null }) => (u.approvedAt ? "blocked" : "pending");

const DUMMY_HASH = bcrypt.hashSync("km-dummy-password", 10);

export const googleEnabled = Boolean(process.env.AUTH_GOOGLE_ID && process.env.AUTH_GOOGLE_SECRET);

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  // Prisma 7 klienti alohida papkaga generatsiya qilingan, adapter turi esa @prisma/client'niki.
  adapter: PrismaAdapter(db as unknown as Parameters<typeof PrismaAdapter>[0]),
  providers: [
    ...(googleEnabled ? [Google({ allowDangerousEmailAccountLinking: false })] : []),
    Credentials({
      credentials: { email: {}, password: {} },
      async authorize(raw) {
        const parsed = loginSchema.safeParse(raw);
        if (!parsed.success) return null;
        const { email, password } = parsed.data;

        const user = await db.user.findUnique({ where: { email } });
        // Taymingga asoslangan hujumni qiyinlashtirish uchun hash baribir solishtiriladi
        const hash = user?.passwordHash ?? DUMMY_HASH;
        const ok = await bcrypt.compare(password, hash);
        if (!user || !user.passwordHash || !ok) return null;
        if (!user.isActive) throw inactiveReason(user) === "pending" ? new PendingError() : new BlockedError();

        return { id: user.id, name: user.name, email: user.email, image: user.image, role: user.role };
      },
    }),
  ],
  callbacks: {
    ...authConfig.callbacks,
    // Google orqali kirishda ham tasdiqlanmagan/bloklanganlarni to'xtatamiz.
    // Yangi Google foydalanuvchisi yaratiladi (sukut bo'yicha isActive=false) — u ham tasdiqlashni kutadi.
    async signIn({ user }) {
      if (!user.email) return false;
      const existing = await db.user.findUnique({
        where: { email: user.email.toLowerCase() },
        select: { isActive: true, approvedAt: true },
      });
      if (!existing) return true;
      if (existing.isActive) return true;
      return `/login?status=${inactiveReason(existing)}`;
    },
    async jwt({ token, user }) {
      if (user?.id) {
        token.id = user.id;
        // Google foydalanuvchisi uchun rol bazadan olinadi
        const dbUser = await db.user.findUnique({ where: { id: user.id }, select: { role: true } });
        token.role = dbUser?.role ?? "USER";
      }
      return token;
    },
  },
  events: {
    async signIn({ user, account }) {
      await logAudit({
        userId: user.id ?? null,
        action: "LOGIN",
        entity: "User",
        entityId: user.id ?? null,
        meta: { provider: account?.provider ?? "unknown" },
      });
    },
  },
});
