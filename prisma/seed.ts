// Boshlang'ich ma'lumotlar: birinchi ADMIN + katalog (bo'limlar va mahsulotlar).
// Qayta ishga tushirish xavfsiz: mavjud bo'lim/mahsulotlar va admin kiritgan narxlar o'zgarmaydi.
// Ishga tushirish: npx prisma db seed
import "dotenv/config";
import bcrypt from "bcryptjs";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "../lib/generated/prisma/client";
import { CATALOG } from "./catalog-data";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

async function seedAdmin() {
  const email = process.env.SEED_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.SEED_ADMIN_PASSWORD ?? "";
  if (!email || password.length < 8) {
    console.warn("⚠ SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD (kamida 8 belgi) .env da yo'q — admin yaratilmadi.");
    return;
  }
  const passwordHash = await bcrypt.hash(password, 12);
  const admin = await db.user.upsert({
    where: { email },
    // Mavjud bo'lsa faqat rol va faollik tiklanadi — parol ustidan yozilmaydi
    update: { role: "ADMIN", isActive: true },
    create: { email, name: "Administrator", role: "ADMIN", passwordHash },
  });
  await db.auditLog.create({
    data: { userId: admin.id, action: "SEED", entity: "User", entityId: admin.id, meta: { role: "ADMIN" } },
  });
  console.log(`✓ Admin tayyor: ${email}`);
}

async function seedCatalog() {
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
  await seedAdmin();
  await seedCatalog();
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
