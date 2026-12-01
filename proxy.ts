import NextAuth from "next-auth";
import { authConfig } from "@/lib/auth.config";

// Next.js 16 da "middleware" endi "proxy" deb ataladi.
// Bu yerda faqat JWT cookie tekshiriladi (bazaga murojaat yo'q) — tezkor birinchi to'siq.
const { auth } = NextAuth(authConfig);

export default auth;

export const config = {
  matcher: ["/cabinet/:path*", "/admin/:path*"],
};
