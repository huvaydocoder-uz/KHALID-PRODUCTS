import "dotenv/config";
import { defineConfig } from "prisma/config";

// Migratsiyalar uchun TO'G'RIDAN-TO'G'RI ulanish (DIRECT_URL) ishlatiladi:
// Neon/Supabase "pooled" ulanishi (pgbouncer) migratsiya qulflarini qo'llab-quvvatlamaydi.
// Ilova esa ishlash vaqtida lib/db.ts orqali pooled DATABASE_URL dan foydalanadi.
// DATABASE_URL_UNPOOLED — Vercel'ning Neon integratsiyasi avtomatik qo'yadigan nom.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: process.env["DIRECT_URL"] || process.env["DATABASE_URL_UNPOOLED"] || process.env["DATABASE_URL"],
  },
});
