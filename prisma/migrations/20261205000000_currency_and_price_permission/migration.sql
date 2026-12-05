-- Valyuta (UZS/USD), CBU kurslari tarixi va narxni o'zgartirish huquqi.
-- Faqat qo'shimcha ustunlar: mavjud narxlar so'mda (UZS) qoladi, hech narsa o'chmaydi.

-- CreateEnum
CREATE TYPE "Currency" AS ENUM ('UZS', 'USD');

-- AlterTable
ALTER TABLE "calculation_items" ADD COLUMN     "basePrice" DECIMAL(14,2),
ADD COLUMN     "lineTotalUsd" DECIMAL(16,2),
ADD COLUMN     "priceOverridden" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "unitPriceUsd" DECIMAL(14,4);

-- AlterTable
ALTER TABLE "calculations" ADD COLUMN     "rateDate" DATE,
ADD COLUMN     "totalUsd" DECIMAL(16,2),
ADD COLUMN     "usdRate" DECIMAL(14,4);

-- AlterTable
ALTER TABLE "products" ADD COLUMN     "priceCurrency" "Currency" NOT NULL DEFAULT 'UZS';

-- AlterTable
ALTER TABLE "users" ADD COLUMN     "canEditPrices" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "exchange_rates" (
    "id" TEXT NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'USD',
    "rate" DECIMAL(14,4) NOT NULL,
    "date" DATE NOT NULL,
    "fetchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "exchange_rates_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "exchange_rates_currency_date_key" ON "exchange_rates"("currency", "date");

