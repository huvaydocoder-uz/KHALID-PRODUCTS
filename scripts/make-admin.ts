// Mavjud foydalanuvchini ADMIN qilish (masalan, Google orqali kirgan rahbar uchun).
// Ishlatish: npm run make-admin -- rahbar@gmail.com
import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../lib/generated/prisma/client";

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.error("Email kiriting: npm run make-admin -- email@example.com");
  process.exit(1);
}

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

db.user
  .update({ where: { email }, data: { role: "ADMIN", isActive: true, approvedAt: new Date() } })
  .then(async (u) => {
    await db.auditLog.create({ data: { userId: u.id, action: "ROLE_CHANGE", entity: "User", entityId: u.id, meta: { role: "ADMIN", via: "cli" } } });
    console.log(`✓ ${email} endi ADMIN`);
  })
  .catch(() => {
    console.error(`✗ ${email} topilmadi. Avval shu email bilan ro'yxatdan o'ting.`);
    process.exitCode = 1;
  })
  .finally(() => db.$disconnect());
