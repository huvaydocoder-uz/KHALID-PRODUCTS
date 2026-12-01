import type { NextAuthConfig } from "next-auth";

// Bazaga murojaat qilmaydigan "yengil" konfiguratsiya — proxy.ts shuni ishlatadi.
// To'liq konfiguratsiya (Prisma, parol tekshiruvi) lib/auth.ts da.

const PROTECTED = ["/cabinet", "/admin"];

const startsWithAny = (path: string, list: string[]) =>
  list.some((p) => path === p || path.startsWith(`${p}/`));

export const authConfig = {
  // Vercel va `next start` ortidagi proksi (Host sarlavhasi) ga ishonish
  trustHost: true,
  pages: { signIn: "/login" },
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  providers: [],
  callbacks: {
    // Proxy darajasidagi birinchi to'siq: faqat "kirganmi?" tekshiriladi.
    // ROL va BLOKLASH tekshiruvi bazadan, serverda (lib/dal.ts → requireAdmin/requireUser):
    // JWT ichidagi rol eskirgan bo'lishi mumkin, baza esa har doim aniq.
    authorized({ auth, request: { nextUrl } }) {
      if (startsWithAny(nextUrl.pathname, PROTECTED)) return !!auth?.user; // → /login?callbackUrl=...
      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role ?? "USER";
      }
      return token;
    },
    session({ session, token }) {
      if (token.id) session.user.id = token.id;
      session.user.role = token.role ?? "USER";
      return session;
    },
  },
} satisfies NextAuthConfig;
