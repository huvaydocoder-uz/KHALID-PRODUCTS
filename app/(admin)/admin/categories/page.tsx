import type { Metadata } from "next";
import { requireAdmin } from "@/lib/dal";
import { getDictionary } from "@/lib/i18n";
import { getAdminCategories } from "@/lib/data/admin";
import { CategoryManager } from "@/components/admin/category-manager";

export const metadata: Metadata = { title: "Bo'limlar / Разделы" };

export default async function AdminCategoriesPage() {
  const [, { locale, t }] = await Promise.all([requireAdmin("/admin/categories"), getDictionary()]);
  const categories = await getAdminCategories();

  return (
    <main className="grid gap-4">
      <h2 className="text-xl font-semibold">
        {t.admin.categories} <span className="text-base font-normal text-muted-foreground">· {categories.length}</span>
      </h2>
      <p className="text-sm text-muted-foreground">{t.admin.catalogUpdatedHint}</p>
      <CategoryManager categories={categories} locale={locale} t={{ admin: t.admin, errors: t.errors }} />
    </main>
  );
}
