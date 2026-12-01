-- Ro'yxatdan o'tganlarni admin tasdiqlashi (C varianti)

-- Yangi foydalanuvchilar sukut bo'yicha faol emas
ALTER TABLE "users" ALTER COLUMN "isActive" SET DEFAULT false;

-- Tasdiqlangan vaqt
ALTER TABLE "users" ADD COLUMN "approvedAt" TIMESTAMP(3);

-- Mavjud foydalanuvchilar allaqachon tasdiqlangan hisoblanadi
UPDATE "users" SET "approvedAt" = "createdAt" WHERE "approvedAt" IS NULL;
