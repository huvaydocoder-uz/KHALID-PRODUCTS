import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { requireUser } from "@/lib/dal";
import { getDictionary } from "@/lib/i18n";
import { getMyCalculations } from "@/lib/data/calculations";
import { calculationListSchema } from "@/lib/validations/calculation";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CalculationsTable } from "@/components/cabinet/calculations-table";
import { EmptyState } from "@/components/cabinet/empty-state";

export const metadata: Metadata = { title: "Hisob-kitoblar / Расчёты" };

const STATUSES = ["DRAFT", "SENT", "CONFIRMED", "CANCELLED"] as const;

export default async function CalculationsPage({ searchParams }: PageProps<"/cabinet/calculations">) {
  const [user, { t }, sp] = await Promise.all([requireUser("/cabinet/calculations"), getDictionary(), searchParams]);
  // URL parametrlari ham Zod bilan tekshiriladi (noto'g'ri qiymat → e'tiborsiz)
  const filters = calculationListSchema.parse({ q: sp.q, status: sp.status, page: sp.page });
  const page = filters.page ?? 1;
  const { rows, total, pages } = await getMyCalculations(user, { ...filters, page });

  const qs = (p: number) => {
    const u = new URLSearchParams();
    if (filters.q) u.set("q", filters.q);
    if (filters.status) u.set("status", filters.status);
    if (p > 1) u.set("page", String(p));
    const s = u.toString();
    return `/cabinet/calculations${s ? `?${s}` : ""}`;
  };
  const filtered = Boolean(filters.q || filters.status);

  return (
    <main className="grid gap-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h1 className="metal-text text-2xl font-black sm:text-3xl">{t.cabinet.myCalculations}</h1>
        <span className="text-sm text-muted-foreground">{total}</span>
      </div>

      {sp.deleted === "1" && (
        <p role="status" className="rounded-lg border border-success/40 bg-success/10 px-3 py-2 text-sm text-success">
          {t.cabinet.deleted}
        </p>
      )}

      {/* Oddiy GET forma — JavaScript'siz ham ishlaydi, URL'ni ulashish mumkin */}
      <form className="flex flex-wrap gap-2" role="search">
        <div className="relative min-w-0 flex-1 basis-60">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input name="q" defaultValue={filters.q} placeholder={t.cabinet.searchPlaceholder} className="h-10 bg-card pl-9" aria-label={t.cabinet.searchPlaceholder} />
        </div>
        <select
          name="status"
          defaultValue={filters.status ?? ""}
          className="h-10 rounded-lg border bg-card px-3 text-sm"
          aria-label={t.cabinet.colStatus}
        >
          <option value="">{t.cabinet.allStatuses}</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>
              {t.statuses[s]}
            </option>
          ))}
        </select>
        <Button type="submit" variant="outline" className="h-10">
          {t.cabinet.filter}
        </Button>
        {filtered && (
          <Link href="/cabinet/calculations" className={buttonVariants({ variant: "ghost", className: "h-10" })}>
            {t.cabinet.reset}
          </Link>
        )}
      </form>

      {rows.length ? (
        <CalculationsTable rows={rows} t={t} />
      ) : filtered ? (
        <EmptyState title={t.cabinet.emptyFiltered} />
      ) : (
        <EmptyState title={t.cabinet.empty} hint={t.cabinet.emptyHint} action={{ href: "/", label: t.cabinet.newCalc }} />
      )}

      {pages > 1 && (
        <nav className="flex items-center justify-center gap-2" aria-label="Pagination">
          <Link
            href={qs(page - 1)}
            aria-disabled={page <= 1}
            className={cn(buttonVariants({ variant: "outline" }), page <= 1 && "pointer-events-none opacity-40")}
          >
            ← {t.cabinet.prev}
          </Link>
          <span className="tabular px-2 text-sm text-muted-foreground">
            {t.cabinet.pageOf} {page} / {pages}
          </span>
          <Link
            href={qs(page + 1)}
            aria-disabled={page >= pages}
            className={cn(buttonVariants({ variant: "outline" }), page >= pages && "pointer-events-none opacity-40")}
          >
            {t.cabinet.next} →
          </Link>
        </nav>
      )}
    </main>
  );
}
