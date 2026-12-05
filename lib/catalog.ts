import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { db } from "@/lib/db";

export const CATALOG_TAG = "catalog";

export type CatalogCategory = {
  id: string;
  slug: string;
  nameUz: string;
  nameRu: string;
  icon: string | null;
};

export type CatalogProduct = {
  id: string;
  categoryId: string;
  nameUz: string;
  nameRu: string;
  size: string | null;
  unit: "METR" | "DONA" | "KG" | "TONNA" | "LIST" | "PACHKA" | "M2" | "KOMPLEKT";
  price: number;
  /** price qaysi valyutada kiritilgan */
  priceCurrency: "UZS" | "USD";
  stock: number | null;
  note: string | null;
  isAvailable: boolean;
};

export type Catalog = { categories: CatalogCategory[]; products: CatalogProduct[] };

/**
 * Ochiq katalog (faol bo'limlar + ularning mahsulotlari).
 * Serverda keshlanadi; admin narx/mahsulotni o'zgartirganda updateTag("catalog") bilan yangilanadi.
 */
export async function getCatalog(): Promise<Catalog> {
  "use cache";
  cacheTag(CATALOG_TAG);
  cacheLife("hours");

  const categories = await db.category.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: "asc" }, { nameUz: "asc" }],
    select: { id: true, slug: true, nameUz: true, nameRu: true, icon: true },
  });
  const products = await db.product.findMany({
    where: { category: { isActive: true } },
    orderBy: [{ category: { sortOrder: "asc" } }, { sortOrder: "asc" }, { nameUz: "asc" }],
    select: {
      id: true, categoryId: true, nameUz: true, nameRu: true, size: true, unit: true,
      price: true, priceCurrency: true, stock: true, note: true, isAvailable: true,
    },
  });

  return {
    categories,
    // Prisma Decimal → oddiy son (klientga va keshga uzatish uchun)
    products: products.map((p) => ({
      ...p,
      price: Number(p.price),
      stock: p.stock === null ? null : Number(p.stock),
    })),
  };
}
