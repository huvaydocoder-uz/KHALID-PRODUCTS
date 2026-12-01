import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { requireAdmin } from "@/lib/dal";
import { getDictionary } from "@/lib/i18n";
import { getAllCalculations } from "@/lib/data/admin";
import { adminListSchema } from "@/lib/validations/admin";
import { calcNumber } from "@/lib/i18n/calc-labels";
import { formatNumber } from "@/lib/calc";
import { formatDateTime } from "@/lib/format-date";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/shared/pagination";
import { StatusBadge } from "@/components/cabinet/status-badge";

export const metadata: Metadata = { title: "Hisob-kitoblar / Расчёты" };

const STATUSES = ["DRAFT", "SENT", "CONFIRMED", "CANCELLED"] as const;

export default async function AdminCalculationsPage({ searchParams }: PageProps<"/admin/calculations">) {
  const [, { t }, sp] = await Promise.all([requireAdmin("/admin/calculations"), getDictionary(), searchParams]);
  const f = adminListSchema.parse({ q: sp.q, status: sp.status, page: sp.page });
  const page = f.page ?? 1;
  const { rows, total, pages } = await getAllCalculations({ q: f.q, status: f.status, page });

  return (
    <main className="grid gap-4">
      <h2 className="text-xl font-semibold">
        {t.admin.calculations} <span className="text-base font-normal text-muted-foreground">· {total}</span>
      </h2>

      <form className="flex flex-wrap gap-2" role="search">
        <div className="relative min-w-0 flex-1 basis-60">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input name="q" defaultValue={f.q} placeholder={t.admin.searchCalcs} className="h-10 bg-card pl-9" aria-label={t.admin.searchCalcs} />
        </div>
        <select name="status" defaultValue={f.status ?? ""} className="h-10 rounded-lg border bg-card px-3 text-sm" aria-label={t.admin.colStatus}>
          <option value="">{t.cabinet.allStatuses}</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {t.statuses[s]}
            </option>
          ))}
        </select>
        <Button type="submit" variant="outline" className="h-10">
          {t.admin.filter}
        </Button>
        {(f.q || f.status) && (
          <Link href="/admin/calculations" className={buttonVariants({ variant: "ghost", className: "h-10" })}>
            {t.admin.reset}
          </Link>
        )}
      </form>

      {rows.length === 0 ? (
        <p className="rounded-xl border border-dashed bg-card p-10 text-center text-muted-foreground">{t.admin.noRows}</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
          <table className="w-full min-w-[48rem] text-sm">
            <thead className="metal-surface text-xs text-muted-foreground uppercase">
              <tr className="[&>th]:px-3 [&>th]:py-2.5 [&>th]:text-left [&>th]:font-semibold">
                <th>{t.cabinet.colNumber}</th>
                <th>{t.cabinet.colDate}</th>
                <th>{t.admin.colUser}</th>
                <th>{t.cabinet.colCustomer}</th>
                <th className="text-right!">{t.cabinet.colItems}</th>
                <th className="text-right!">{t.cabinet.colTotal}</th>
                <th>{t.cabinet.colStatus}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id} className="relative border-t hover:bg-muted/40 [&>td]:px-3 [&>td]:py-2.5">
                  <td>
                    {/* Tafsilot kabinet sahifasida: ADMIN har qanday hisob-kitobni ochishi mumkin */}
                    <Link href={`/cabinet/calculations/${r.id}`} className="font-mono font-semibold after:absolute after:inset-0">
                      {calcNumber(r.number)}
                    </Link>
                  </td>
                  <td className="whitespace-nowrap text-muted-foreground">{formatDateTime(r.createdAt)}</td>
                  <td className="max-w-[12rem] truncate">{r.userLabel}</td>
                  <td className="max-w-[12rem]">
                    <div className="truncate">{r.customerName ?? "—"}</div>
                    {r.customerPhone && <div className="truncate text-xs text-muted-foreground">{r.customerPhone}</div>}
                  </td>
                  <td className="tabular text-right">{r.itemsCount}</td>
                  <td className="tabular text-right font-semibold whitespace-nowrap">
                    {formatNumber(r.total)} <span className="text-xs font-normal text-muted-foreground">{t.common.currency}</span>
                  </td>
                  <td>
                    <StatusBadge status={r.status} label={t.statuses[r.status]} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination
        page={page}
        pages={pages}
        basePath="/admin/calculations"
        params={{ q: f.q, status: f.status }}
        labels={{ prev: t.cabinet.prev, next: t.cabinet.next, page: t.cabinet.pageOf }}
      />
    </main>
  );
}
