import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/dal";
import { getDictionary } from "@/lib/i18n";
import { getAdminCategories, getProductOr404 } from "@/lib/data/admin";
import { ProductForm } from "@/components/admin/product-form";
import { getUsdRate } from "@/lib/rates";

export const metadata: Metadata = { title: "Mahsulotni tahrirlash / Редактирование товара" };

export default async function EditProductPage({ params }: PageProps<"/admin/products/[id]">) {
  const { id } = await params;
  const [, { locale, t }] = await Promise.all([requireAdmin(`/admin/products/${id}`), getDictionary()]);
  const [product, categories, rate] = await Promise.all([getProductOr404(id), getAdminCategories(), getUsdRate()]);

  return (
    <main className="grid max-w-3xl gap-4">
      <Link href="/admin/products" className="text-sm text-muted-foreground hover:underline">
        ← {t.admin.products}
      </Link>
      <h2 className="text-xl font-semibold">
        {t.admin.editProduct}: <span className="font-normal">{locale === "ru" ? product.nameRu : product.nameUz} {product.size}</span>
      </h2>
      <div className="rounded-xl border bg-card p-4 shadow-sm sm:p-6">
        <ProductForm
          product={product}
          categories={categories.map((c) => ({ id: c.id, name: locale === "ru" ? c.nameRu : c.nameUz }))}
          t={{ admin: t.admin, units: t.units, errors: t.errors }}
          rate={rate?.rate ?? null}
        />
      </div>
    </main>
  );
}
