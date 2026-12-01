import { Suspense } from "react";
import { getDictionary } from "@/lib/i18n";
import { CabinetNavLinks } from "@/components/cabinet/cabinet-nav-links";

async function AdminNavInner() {
  const { t } = await getDictionary();
  return (
    <div className="grid gap-3">
      <h1 className="metal-text text-2xl font-black sm:text-3xl">{t.admin.title}</h1>
      <CabinetNavLinks
        links={[
          { href: "/admin", label: t.admin.dashboard, exact: true },
          { href: "/admin/products", label: t.admin.products },
          { href: "/admin/categories", label: t.admin.categories },
          { href: "/admin/users", label: t.admin.users },
          { href: "/admin/calculations", label: t.admin.calculations },
          { href: "/admin/audit", label: t.admin.audit },
        ]}
      />
    </div>
  );
}

export function AdminNav() {
  return (
    <Suspense fallback={<div className="h-20" />}>
      <AdminNavInner />
    </Suspense>
  );
}
