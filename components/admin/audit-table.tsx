import type { Dictionary } from "@/lib/i18n/dictionaries";
import { formatDateTime } from "@/lib/format-date";

type Row = { id: string; action: string; entity: string; meta: string; createdAt: Date; userLabel: string };

const ACTION_STYLE: Record<string, string> = {
  CREATE: "text-success",
  DELETE: "text-destructive",
  ROLE_CHANGE: "text-warning",
};

export function AuditTable({ rows, t }: { rows: Row[]; t: Pick<Dictionary, "admin"> }) {
  return (
    <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
      <table className="w-full text-sm">
        <thead className="metal-surface text-xs text-muted-foreground uppercase">
          <tr className="[&>th]:px-3 [&>th]:py-2.5 [&>th]:text-left [&>th]:font-semibold">
            <th>{t.admin.colWhen}</th>
            <th>{t.admin.colUser}</th>
            <th>{t.admin.colAction}</th>
            <th className="hidden md:table-cell">{t.admin.colDetails}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-t align-top [&>td]:px-3 [&>td]:py-2">
              <td className="whitespace-nowrap text-muted-foreground">{formatDateTime(r.createdAt)}</td>
              <td className="max-w-[12rem] truncate">{r.userLabel}</td>
              <td className="whitespace-nowrap">
                <span className={`font-mono text-xs font-semibold ${ACTION_STYLE[r.action] ?? ""}`}>{r.action}</span>{" "}
                <span className="text-xs text-muted-foreground">{r.entity}</span>
                <div className="mt-0.5 max-w-[70vw] truncate font-mono text-[0.7rem] text-muted-foreground md:hidden">{r.meta}</div>
              </td>
              <td className="hidden max-w-[32rem] md:table-cell">
                <code className="line-clamp-2 font-mono text-[0.7rem] break-all text-muted-foreground" title={r.meta}>
                  {r.meta}
                </code>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
