// Boshlang'ich ma'lumotlar: birinchi ADMIN + katalog (bo'limlar va mahsulotlar).
//
// Vercel'da har deploy'da avtomatik ishlaydi (vercel-build), lekin faqat BIRINCHI marta ta'sir qiladi:
//  - admin: bazada faol ADMIN bo'lmasa yaratiladi (keyin admin rollarini o'zgartirsa — tegilmaydi)
//  - katalog: bazada bitta ham bo'lim bo'lmasa yaratiladi (keyin admin o'chirgan mahsulotlar qaytib kelmaydi)
// Majburan qayta ishlatish (yetishmayotgan mahsulotlarni qo'shish): SEED_FORCE=1 npx prisma db seed
import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../lib/generated/prisma/client";
import { CATALOG } from "./catalog-data";

const connectionString =
  process.env.DIRECT_URL || process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL;
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: connectionString! }) });
const FORCE = process.env.SEED_FORCE === "1";

async function seedAdmin() {
  const activeAdmins = await db.user.count({ where: { role: "ADMIN", isActive: true } });
  if (activeAdmins > 0 && !FORCE) {
    console.log(`• Admin: bazada ${activeAdmins} ta faol admin bor — o'tkazib yuborildi`);
    return;
  }
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD ?? "";
  if (!email || password.length < 8) {
    console.warn("⚠ Admin yaratilmadi: SEED_ADMIN_EMAIL va SEED_ADMIN_PASSWORD (kamida 8 belgi) berilmagan.");
    return;
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const admin = await db.user.upsert({
    where: { email },
    // Mavjud bo'lsa faqat rol va faollik tiklanadi — parol ustidan yozilmaydi
    update: { role: "ADMIN", isActive: true, approvedAt: new Date() },
    create: { email, name: "Administrator", role: "ADMIN", passwordHash, isActive: true, approvedAt: new Date() },
  });
  await db.auditLog.create({
    data: { userId: admin.id, action: "SEED", entity: "User", entityId: admin.id, meta: { role: "ADMIN" } },
  });
  console.log(`✓ Admin tayyor: ${email}`);
}

async function seedCatalog() {
  const existing = await db.category.count();
  if (existing > 0 && !FORCE) {
    console.log(`• Katalog: bazada ${existing} ta bo'lim bor — o'tkazib yuborildi`);
    return;
  }
  let created = 0;
  for (const [ci, cat] of CATALOG.entries()) {
    const category = await db.category.upsert({
      where: { slug: cat.slug },
      update: {},
      create: { slug: cat.slug, nameUz: cat.nameUz, nameRu: cat.nameRu, icon: cat.icon, sortOrder: (ci + 1) * 10 },
    });
    for (const [pi, prod] of cat.products.entries()) {
      const exists = await db.product.findFirst({
        where: { categoryId: category.id, nameUz: prod.nameUz, size: prod.size },
        select: { id: true },
      });
      if (exists) continue;
      await db.product.create({
        data: { ...prod, categoryId: category.id, price: 0, sortOrder: (pi + 1) * 10 },
      });
      created++;
    }
  }
  const total = CATALOG.reduce((n, c) => n + c.products.length, 0);
  console.log(`✓ Katalog: ${CATALOG.length} bo'lim, ${total} mahsulot (${created} ta yangi qo'shildi)`);
  if (created > 0) {
    await db.auditLog.create({ data: { action: "SEED", entity: "Product", meta: { created } } });
  }
}

async function main() {
  if (!connectionString) throw new Error("DATABASE_URL topilmadi");
  await seedAdmin();
  await seedCatalog();
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
