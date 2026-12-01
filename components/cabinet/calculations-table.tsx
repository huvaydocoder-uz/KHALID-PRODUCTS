import Link from "next/link";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { CalculationRow } from "@/lib/data/calculations";
import { calcNumber } from "@/lib/i18n/calc-labels";
import { formatNumber } from "@/lib/calc";
import { formatDateTime } from "@/lib/format-date";
import { StatusBadge } from "@/components/cabinet/status-badge";

type Props = { rows: CalculationRow[]; t: Pick<Dictionary, "cabinet" | "statuses" | "common"> };

/** Hisob-kitoblar jadvali (server komponent). Telefonda ustunlar kartochkaga aylanadi. */
export function CalculationsTable({ rows, t }: Props) {
  return (
    <div className="overflow-clip rounded-xl border bg-card shadow-sm">
      <table className="w-full text-sm">
        <thead className="metal-surface text-xs text-muted-foreground uppercase">
          <tr className="[&>th]:px-3 [&>th]:py-2.5 [&>th]:text-left [&>th]:font-semibold">
            <th>{t.cabinet.colNumber}</th>
            <th className="hidden sm:table-cell">{t.cabinet.colDate}</th>
            <th>{t.cabinet.colCustomer}</th>
            <th className="hidden text-right! md:table-cell">{t.cabinet.colItems}</th>
            <th className="text-right!">{t.cabinet.colTotal}</th>
            <th className="hidden sm:table-cell">{t.cabinet.colStatus}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="relative border-t hover:bg-muted/40">
              <td className="px-3 py-3 align-top">
                {/* Butun qator bosiladigan havola */}
                <Link href={`/cabinet/calculations/${r.id}`} className="font-mono font-semibold after:absolute after:inset-0">
                  {calcNumber(r.number)}
                </Link>
                <div className="mt-0.5 text-xs text-muted-foreground sm:hidden">{formatDateTime(r.createdAt)}</div>
                <div className="mt-1 sm:hidden">
                  <StatusBadge status={r.status} label={t.statuses[r.status]} />
                </div>
              </td>
              <td className="hidden px-3 py-3 whitespace-nowrap text-muted-foreground sm:table-cell">{formatDateTime(r.createdAt)}</td>
              <td className="max-w-[14rem] px-3 py-3">
                <div className="truncate">{r.customerName ?? "—"}</div>
                {r.customerPhone && <div className="truncate text-xs text-muted-foreground">{r.customerPhone}</div>}
              </td>
              <td className="tabular hidden px-3 py-3 text-right md:table-cell">{r.itemsCount}</td>
              <td className="tabular px-3 py-3 text-right font-semibold whitespace-nowrap">
                {formatNumber(r.total)} <span className="text-xs font-normal text-muted-foreground">{t.common.currency}</span>
              </td>
              <td className="hidden px-3 py-3 sm:table-cell">
                <StatusBadge status={r.status} label={t.statuses[r.status]} />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
