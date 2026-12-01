import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/dal";
import { getDictionary } from "@/lib/i18n";
import { getCalculationOr404 } from "@/lib/data/calculations";
import { bothCalcLabels, calcNumber } from "@/lib/i18n/calc-labels";
import { formatNumber } from "@/lib/calc";
import { formatDateTime } from "@/lib/format-date";
import { buttonVariants } from "@/components/ui/button";
import { StatusBadge } from "@/components/cabinet/status-badge";
import { CalculationActions } from "@/components/cabinet/calculation-actions";
import { CalculationInfoForm } from "@/components/cabinet/calculation-info-form";

export const metadata: Metadata = { title: "Hisob-kitob / Расчёт" };

export default async function CalculationDetailPage({ params }: PageProps<"/cabinet/calculations/[id]">) {
  const { id } = await params;
  const [user, { locale, t }] = await Promise.all([requireUser(`/cabinet/calculations/${id}`), getDictionary()]);
  // Egasi yoki ADMIN bo'lmasa — 404
  const calc = await getCalculationOr404(id, user);
  const zeroPrice = calc.items.filter((i) => i.unitPrice <= 0).length;

  return (
    <main className="grid gap-5">
      <div>
        <Link href="/cabinet/calculations" className="text-sm text-muted-foreground hover:underline">
          ← {t.cabinet.backToList}
        </Link>
      </div>

      <header className="flex flex-wrap items-start justify-between gap-3">
        <div className="grid gap-1">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="metal-text font-mono text-2xl font-black sm:text-3xl">{calcNumber(calc.number)}</h1>
            <StatusBadge status={calc.status} label={t.statuses[calc.status]} />
          </div>
          <p className="text-sm text-muted-foreground">
            {t.cabinet.createdAt}: {formatDateTime(calc.createdAt)}
            {!calc.isOwner && ` · ${calc.owner.name ?? calc.owner.email}`}
          </p>
        </div>
        <div className="metal-surface rounded-xl border px-4 py-2 text-right">
          <div className="text-xs text-muted-foreground">{t.calc.grandTotal}</div>
          <div className="metal-text tabular text-2xl font-black">
            {formatNumber(calc.total)} {t.common.currency}
          </div>
        </div>
      </header>

      <CalculationActions
        calc={{
          id: calc.id,
          number: calc.number,
          status: calc.status,
          total: calc.total,
          createdAt: calc.createdAt.toISOString(),
          customerName: calc.customerName,
          customerPhone: calc.customerPhone,
          items: calc.items,
        }}
        locale={locale}
        labels={bothCalcLabels()}
        t={{ cabinet: t.cabinet, statuses: t.statuses, errors: t.errors }}
      />

      <section className="overflow-clip rounded-xl border bg-card shadow-sm">
        <table className="w-full text-sm">
          <thead className="metal-surface text-xs text-muted-foreground uppercase">
            <tr className="[&>th]:px-3 [&>th]:py-2.5 [&>th]:font-semibold">
              <th className="w-10 text-left">{t.calc.colNo}</th>
              <th className="text-left">{t.calc.colProduct}</th>
              <th className="text-right">{t.calc.colQty}</th>
              <th className="hidden text-right sm:table-cell">{t.calc.colPrice}</th>
              <th className="text-right">{t.calc.colSum}</th>
            </tr>
          </thead>
          <tbody>
            {calc.items.map((i, idx) => (
              <tr key={i.id} className="border-t [&>td]:px-3 [&>td]:py-2.5">
                <td className="text-muted-foreground">{idx + 1}</td>
                <td>
                  {locale === "ru" ? i.nameRu : i.nameUz} <b className="whitespace-nowrap">{i.size}</b>
                  {!i.productId && <span className="ml-2 text-xs text-warning">({t.cabinet.removedProduct})</span>}
                  <div className="text-xs text-muted-foreground sm:hidden">
                    {i.unitPrice > 0 ? `${formatNumber(i.unitPrice)} / ${t.units[i.unit]}` : t.calc.noPrice}
                  </div>
                </td>
                <td className="tabular text-right whitespace-nowrap">
                  {formatNumber(i.quantity, 3)} {t.units[i.unit]}
                </td>
                <td className="tabular hidden text-right whitespace-nowrap sm:table-cell">
                  {i.unitPrice > 0 ? formatNumber(i.unitPrice) : <i className="text-muted-foreground">{t.calc.noPrice}</i>}
                </td>
                <td className="tabular text-right font-semibold whitespace-nowrap">{i.unitPrice > 0 ? formatNumber(i.lineTotal) : "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <p className="text-xs text-muted-foreground">
        {t.cabinet.snapshotHint}
        {zeroPrice > 0 && ` · ${zeroPrice} ${t.calc.zeroPriceWarning}`}
      </p>

      <section className="grid gap-3 rounded-xl border bg-card p-4 shadow-sm">
        <h2 className="font-semibold">{t.cabinet.customerInfo}</h2>
        <CalculationInfoForm
          id={calc.id}
          initial={{ customerName: calc.customerName ?? "", customerPhone: calc.customerPhone ?? "", note: calc.note ?? "" }}
          t={{ cabinet: t.cabinet, calc: t.calc, errors: t.errors }}
        />
      </section>

      <div>
        <Link href="/" className={buttonVariants({ variant: "ghost" })}>
          + {t.cabinet.newCalc}
        </Link>
      </div>
    </main>
  );
}
