import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/dal";
import { getDictionary } from "@/lib/i18n";
import { getCalculationOr404 } from "@/lib/data/calculations";
import { bothCalcLabels, calcNumber } from "@/lib/i18n/calc-labels";
import { formatNumber } from "@/lib/calc";
import { formatDateTime } from "@/lib/format-date";
import { formatRateDate, formatUsd } from "@/lib/currency";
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
  const zeroPrice = calc.items.filter((i) => i.unitPrice <= 0 && !i.unitPriceUsd).length;
  const anyOverridden = calc.items.some((i) => i.priceOverridden);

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
          {calc.totalUsd !== null && <div className="tabular text-sm font-semibold text-muted-foreground">{formatUsd(calc.totalUsd)}</div>}
          {calc.usdRate && calc.rateDate && (
            <div className="tabular text-[0.7rem] text-muted-foreground">
              {t.cabinet.rateAtSave}: 1 $ = {formatNumber(calc.usdRate)} {t.common.currency} ({formatRateDate(calc.rateDate)})
            </div>
          )}
        </div>
      </header>

      <CalculationActions
        calc={{
          id: calc.id,
          number: calc.number,
          status: calc.status,
          total: calc.total,
          totalUsd: calc.totalUsd,
          usdRate: calc.usdRate,
          rateDate: calc.rateDate,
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
              <th className="hidden text-right md:table-cell">{t.calc.colSumUsd}</th>
            </tr>
          </thead>
          <tbody>
            {calc.items.map((i, idx) => (
              <tr key={i.id} className="border-t [&>td]:px-3 [&>td]:py-2.5">
                <td className="text-muted-foreground">{idx + 1}</td>
                <td>
                  {locale === "ru" ? i.nameRu : i.nameUz} <b className="whitespace-nowrap">{i.size}</b>
                  {i.priceOverridden && (
                    <span
                      className="ml-1 text-warning"
                      title={`${t.calc.priceOverridden}${i.basePrice ? ` · ${t.calc.basePrice}: ${formatNumber(i.basePrice)}` : ""}`}
                    >
                      *
                    </span>
                  )}
                  {!i.productId && <span className="ml-2 text-xs text-warning">({t.cabinet.removedProduct})</span>}
                  <div className="text-xs text-muted-foreground sm:hidden">
                    {i.unitPrice > 0 ? `${formatNumber(i.unitPrice)} / ${t.units[i.unit]}` : t.calc.noPrice}
                  </div>
                </td>
                <td className="tabular text-right whitespace-nowrap">
                  {formatNumber(i.quantity, 3)} {t.units[i.unit]}
                </td>
                <td className={`tabular hidden text-right whitespace-nowrap sm:table-cell ${i.priceOverridden ? "text-warning" : ""}`}>
                  {i.unitPrice > 0 ? formatNumber(i.unitPrice) : <i className="text-muted-foreground">{t.calc.noPrice}</i>}
                  {i.unitPriceUsd !== null && <span className="block text-[0.7rem] text-muted-foreground">{formatUsd(i.unitPriceUsd)}</span>}
                </td>
                <td className="tabular text-right font-semibold whitespace-nowrap">{i.unitPrice > 0 ? formatNumber(i.lineTotal) : "—"}</td>
                <td className="tabular hidden text-right whitespace-nowrap text-muted-foreground md:table-cell">
                  {i.lineTotalUsd !== null ? formatUsd(i.lineTotalUsd) : "—"}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <p className="text-xs text-muted-foreground">
        {t.cabinet.snapshotHint}
        {zeroPrice > 0 && ` · ${zeroPrice} ${t.calc.zeroPriceWarning}`}
        {anyOverridden && ` · ${t.calc.overriddenNote}`}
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
