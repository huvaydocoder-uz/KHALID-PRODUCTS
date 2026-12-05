import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { requireAdmin } from "@/lib/dal";
import { getDictionary } from "@/lib/i18n";
import { getAdminCategories, getAdminProducts } from "@/lib/data/admin";
import { adminListSchema } from "@/lib/validations/admin";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ProductsTable } from "@/components/admin/products-table";
import { RateBadge } from "@/components/shared/rate-badge";
import { getUsdRate } from "@/lib/rates";

export const metadata: Metadata = { title: "Mahsulotlar / Товары" };

export default async function AdminProductsPage({ searchParams }: PageProps<"/admin/products">) {
  const [, { locale, t }, sp] = await Promise.all([requireAdmin("/admin/products"), getDictionary(), searchParams]);
  const f = adminListSchema.parse({ q: sp.q, category: sp.category, noPrice: sp.noPrice });
  const [categories, rows, rate] = await Promise.all([
    getAdminCategories(),
    getAdminProducts({ q: f.q, category: f.category, noPrice: f.noPrice === "1" }),
    getUsdRate(),
  ]);
  const filtered = Boolean(f.q || f.category || f.noPrice);
  const createdId = typeof sp.created === "string" ? sp.created : undefined;

  return (
    <main className="grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold">
          {t.admin.products} <span className="text-base font-normal text-muted-foreground">· {rows.length} {t.admin.productsCount}</span>
        </h2>
        <Link href="/admin/products/new" className={buttonVariants({ className: "metal-button h-10 px-4" })}>
          + {t.admin.newProduct}
        </Link>
      </div>

      {createdId && (
        <p role="status" className="rounded-lg border border-success/40 bg-success/10 px-3 py-2 text-sm text-success">
          ✓ {t.admin.created}. {t.admin.catalogUpdatedHint}
        </p>
      )}

      <form className="flex flex-wrap gap-2" role="search">
        <div className="relative min-w-0 flex-1 basis-60">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input name="q" defaultValue={f.q} placeholder={t.admin.search} className="h-10 bg-card pl-9" aria-label={t.admin.search} />
        </div>
        <select name="category" defaultValue={f.category ?? ""} className="h-10 max-w-full rounded-lg border bg-card px-3 text-sm" aria-label={t.admin.category}>
          <option value="">{t.admin.allCategories}</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {locale === "ru" ? c.nameRu : c.nameUz} ({c.productsCount})
            </option>
          ))}
        </select>
        <label className="flex h-10 items-center gap-2 rounded-lg border bg-card px-3 text-sm">
          <input type="checkbox" name="noPrice" value="1" defaultChecked={f.noPrice === "1"} className="size-4" />
          {t.admin.onlyNoPrice}
        </label>
        <Button type="submit" variant="outline" className="h-10">
          {t.admin.filter}
        </Button>
        {filtered && (
          <Link href="/admin/products" className={buttonVariants({ variant: "ghost", className: "h-10" })}>
            {t.admin.reset}
          </Link>
        )}
      </form>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm text-muted-foreground">💡 {t.admin.quickEditHint}</p>
        <RateBadge rate={rate} labels={{ line: t.calc.rateLine, saved: t.calc.rateSavedNote, missing: t.calc.rateMissing }} />
      </div>

      {rows.length ? (
        <ProductsTable rows={rows} locale={locale} t={{ admin: t.admin, units: t.units, errors: t.errors }} highlightId={createdId} rate={rate?.rate ?? null} />
      ) : (
        <p className="rounded-xl border border-dashed bg-card p-10 text-center text-muted-foreground">{t.admin.noProducts}</p>
      )}
    </main>
  );
}
