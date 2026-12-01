import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/dal";
import { getDictionary } from "@/lib/i18n";
import { getDashboardStats } from "@/lib/data/admin";
import { formatNumber } from "@/lib/calc";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { AuditTable } from "@/components/admin/audit-table";

export const metadata: Metadata = { title: "Admin panel" };

export default async function AdminDashboard() {
  const [, { t }] = await Promise.all([requireAdmin(), getDictionary()]);
  const s = await getDashboardStats();

  const cards = [
    // Tasdiqlash kutayotganlar — birinchi o'rinda, bo'lsa ko'zga tashlanadi
    { label: t.admin.statPending, value: formatNumber(s.pendingUsers), href: "/admin/users?pending=1", warn: s.pendingUsers > 0 },
    { label: t.admin.statProducts, value: formatNumber(s.products), href: "/admin/products" },
    { label: t.admin.statNoPrice, value: formatNumber(s.noPrice), href: "/admin/products?noPrice=1", warn: s.noPrice > 0 },
    { label: t.admin.statCategories, value: formatNumber(s.categories), href: "/admin/categories" },
    { label: t.admin.statUsers, value: formatNumber(s.users), href: "/admin/users" },
    { label: t.admin.statCalcs, value: formatNumber(s.calcs), href: "/admin/calculations" },
    { label: t.admin.statConfirmedSum, value: `${formatNumber(s.confirmedSum)} ${t.common.currency}`, href: "/admin/calculations?status=CONFIRMED" },
  ];

  return (
    <main className="grid gap-6">
      <section className="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-7">
        {cards.map((c) => (
          <Link
            key={c.label}
            href={c.href}
            className={cn(
              "metal-surface rounded-xl border p-4 shadow-sm transition-shadow hover:shadow-md",
              c.warn && "border-warning/50"
            )}
          >
            <div className="text-xs text-muted-foreground">{c.label}</div>
            <div className={cn("tabular mt-1 text-xl font-bold", c.warn && "text-warning")}>{c.value}</div>
          </Link>
        ))}
      </section>

      <div className="flex flex-wrap gap-2">
        <Link href="/admin/products/new" className={buttonVariants({ className: "metal-button h-10 px-4" })}>
          + {t.admin.newProduct}
        </Link>
        <Link href="/admin/categories" className={buttonVariants({ variant: "outline", className: "h-10" })}>
          + {t.admin.newCategory}
        </Link>
      </div>

      <section className="grid gap-3">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold">{t.admin.recentActivity}</h2>
          <Link href="/admin/audit" className={buttonVariants({ variant: "ghost" })}>
            {t.admin.audit} →
          </Link>
        </div>
        {s.recent.length ? (
          <AuditTable rows={s.recent} t={t} />
        ) : (
          <p className="rounded-xl border border-dashed p-6 text-center text-muted-foreground">{t.admin.noRows}</p>
        )}
      </section>
    </main>
  );
}
