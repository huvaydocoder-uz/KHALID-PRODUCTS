import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/dal";
import { getDictionary } from "@/lib/i18n";
import { getAdminCategories } from "@/lib/data/admin";
import { ProductForm } from "@/components/admin/product-form";
import { getUsdRate } from "@/lib/rates";

export const metadata: Metadata = { title: "Yangi mahsulot / Новый товар" };

export default async function NewProductPage({ searchParams }: PageProps<"/admin/products/new">) {
  const [, { locale, t }, sp] = await Promise.all([requireAdmin("/admin/products/new"), getDictionary(), searchParams]);
  const [categories, rate] = await Promise.all([getAdminCategories(), getUsdRate()]);

  return (
    <main className="grid max-w-3xl gap-4">
      <Link href="/admin/products" className="text-sm text-muted-foreground hover:underline">
        ← {t.admin.products}
      </Link>
      <h2 className="text-xl font-semibold">{t.admin.newProduct}</h2>
      {categories.length === 0 ? (
        <p className="rounded-xl border border-dashed p-6 text-muted-foreground">
          {t.admin.noCategories}{" "}
          <Link href="/admin/categories" className="underline">
            + {t.admin.newCategory}
          </Link>
        </p>
      ) : (
        <div className="rounded-xl border bg-card p-4 shadow-sm sm:p-6">
          <ProductForm
            categories={categories.map((c) => ({ id: c.id, name: locale === "ru" ? c.nameRu : c.nameUz }))}
            defaultCategoryId={typeof sp.category === "string" ? sp.category : undefined}
            t={{ admin: t.admin, units: t.units, errors: t.errors }}
            rate={rate?.rate ?? null}
          />
        </div>
      )}
    </main>
  );
}
