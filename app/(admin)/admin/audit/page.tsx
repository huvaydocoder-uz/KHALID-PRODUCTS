import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/dal";
import { getDictionary } from "@/lib/i18n";
import { getAuditLogs } from "@/lib/data/admin";
import { adminListSchema } from "@/lib/validations/admin";
import { cn } from "@/lib/utils";
import { AuditTable } from "@/components/admin/audit-table";
import { Pagination } from "@/components/shared/pagination";

export const metadata: Metadata = { title: "Audit" };

const ENTITIES = ["Product", "Category", "User", "Calculation"] as const;

export default async function AdminAuditPage({ searchParams }: PageProps<"/admin/audit">) {
  const [, { t }, sp] = await Promise.all([requireAdmin("/admin/audit"), getDictionary(), searchParams]);
  const f = adminListSchema.parse({ entity: sp.entity, page: sp.page });
  const page = f.page ?? 1;
  const { rows, total, pages } = await getAuditLogs({ entity: f.entity, page });

  const chips = [{ value: undefined, label: t.admin.allEntities }, ...ENTITIES.map((e) => ({ value: e, label: e }))];

  return (
    <main className="grid gap-4">
      <h2 className="text-xl font-semibold">
        {t.admin.audit} <span className="text-base font-normal text-muted-foreground">· {total}</span>
      </h2>
      <nav className="flex flex-wrap gap-2" aria-label={t.admin.colEntity}>
        {chips.map((c) => (
          <Link
            key={c.label}
            href={c.value ? `/admin/audit?entity=${c.value}` : "/admin/audit"}
            className={cn(
              "inline-flex h-9 items-center rounded-full border px-4 text-sm",
              f.entity === c.value ? "metal-button" : "bg-card hover:bg-muted"
            )}
          >
            {c.label}
          </Link>
        ))}
      </nav>
      {rows.length ? (
        <AuditTable rows={rows} t={t} />
      ) : (
        <p className="rounded-xl border border-dashed bg-card p-10 text-center text-muted-foreground">{t.admin.noRows}</p>
      )}
      <Pagination
        page={page}
        pages={pages}
        basePath="/admin/audit"
        params={{ entity: f.entity }}
        labels={{ prev: t.cabinet.prev, next: t.cabinet.next, page: t.cabinet.pageOf }}
      />
    </main>
  );
}
