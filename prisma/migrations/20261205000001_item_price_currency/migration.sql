-- Hisob qatori narxi qaysi valyutada belgilangani (Excel formulalari va aniq konvertatsiya uchun).

-- AlterTable
ALTER TABLE "calculation_items" ADD COLUMN     "priceCurrency" "Currency" NOT NULL DEFAULT 'UZS';

