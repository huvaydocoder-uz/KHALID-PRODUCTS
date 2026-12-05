"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { AlertTriangle, ExternalLink, FileSpreadsheet, LogIn, Save } from "lucide-react";
import { saveCalculation } from "@/actions/calculations";
import type { CatalogProduct } from "@/lib/catalog";
import { formatNumber } from "@/lib/calc";
import { formatIn, type Currency, type RateInfo } from "@/lib/currency";
import type { PricedLine, PriceOverride } from "@/lib/pricing";
import { buildQuoteWorkbook, downloadBlob, quoteFilename } from "@/lib/excel";
import { calcNumber, excelLabelsFrom, type BothCalcLabels } from "@/lib/i18n/calc-labels";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export type SummaryLine = PricedLine & { product: CatalogProduct; qty: number };

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lines: SummaryLine[];
  totals: { uzs: number; usd: number };
  display: Currency;
  rate: RateInfo;
  locale: "uz" | "ru";
  labels: BothCalcLabels;
  canSave: boolean;
  /** Qo'lda o'zgartirilgan narxlar — saqlashda serverga yuboriladi (server huquqni qayta tekshiradi) */
  overrides: Record<string, PriceOverride>;
};

export function SummaryDialog({ open, onOpenChange, lines, totals, display, rate, locale, labels, canSave, overrides }: Props) {
  const t = labels[locale];
  const [excelLang, setExcelLang] = useState<"uz" | "ru">(locale);
  const [customer, setCustomer] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [saving, startSaving] = useTransition();
  const [saved, setSaved] = useState<{ id: string; number: number; key: string } | null>(null);
  const other: Currency = display === "USD" ? "UZS" : "USD";
  const pick = (uzs: number | null, usd: number | null, c: Currency) => (c === "USD" ? usd : uzs);

  // Ro'yxat yoki narx o'zgarsa, "saqlandi" belgisi eskiradi
  const linesKey = lines.map((l) => `${l.product.id}:${l.qty}:${l.unitUzs}`).join("|");
  const savedNow = saved && saved.key === linesKey ? saved : null;

  function save() {
    startSaving(async () => {
      const res = await saveCalculation({
        customerName: customer,
        customerPhone: phone,
        locale,
        items: lines.map((l) => ({
          productId: l.product.id,
          quantity: l.qty,
          ...(overrides[l.product.id] ? { priceOverride: overrides[l.product.id] } : {}),
        })),
      });
      if (res.ok) {
        setSaved({ ...res.data, key: linesKey });
        toast.success(`${t.calc.savedAs}: ${calcNumber(res.data.number)}`);
      } else {
        toast.error(t.errors[res.fieldErrors?.customerPhone ?? res.fieldErrors?.customerName ?? res.error] ?? t.errors.generic);
      }
    });
  }

  const zeroPrice = lines.filter((l) => l.noPrice).length;
  const overStock = lines.some((l) => l.product.stock !== null && l.qty > l.product.stock);
  const anyOverridden = lines.some((l) => l.overridden);

  async function download() {
    setBusy(true);
    try {
      const L = labels[excelLang];
      const blob = await buildQuoteWorkbook({
        rows: lines.map((l) => ({
          name: excelLang === "ru" ? l.product.nameRu : l.product.nameUz,
          size: l.product.size ?? "",
          unit: L.units[l.product.unit],
          qty: l.qty,
          priceUsd: l.unitUsd,
          priceUzs: l.unitUzs,
          sumUsd: l.sumUsd,
          sumUzs: l.sumUzs,
          noPrice: l.noPrice,
          overridden: l.overridden,
          currency: l.currency,
        })),
        totalUzs: totals.uzs,
        totalUsd: totals.usd,
        rate: rate ? { rate: rate.rate, date: rate.date } : null,
        customer: customer.trim() || undefined,
        customerPhone: phone.trim() || undefined,
        labels: excelLabelsFrom(L),
      });
      downloadBlob(blob, quoteFilename());
      toast.success(t.calc.excelReady);
    } catch (err) {
      console.error(err);
      toast.error(t.calc.excelError);
    } finally {
      setBusy(false);
    }
  }

  const curLabel = (c: Currency) => (c === "USD" ? "$" : t.currency);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[92dvh] flex-col gap-3 p-0 sm:max-w-3xl">
        <DialogHeader className="metal-surface metal-edge-bottom relative rounded-t-xl px-5 pt-5 pb-3">
          <DialogTitle className="text-xl">{t.calc.summaryTitle}</DialogTitle>
          <DialogDescription>{t.calc.summaryHint}</DialogDescription>
        </DialogHeader>

        <div className="min-h-0 flex-1 overflow-auto px-5">
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground uppercase">
              <tr className="border-b [&>th]:py-2">
                <th className="w-8 text-left">{t.calc.colNo}</th>
                <th className="text-left">{t.calc.colProduct}</th>
                <th className="text-right">{t.calc.colQty}</th>
                <th className="hidden text-right sm:table-cell">
                  {t.calc.colPrice}, {curLabel(display)}
                </th>
                <th className="text-right">
                  {t.calc.colSum}, {curLabel(display)}
                </th>
              </tr>
            </thead>
            <tbody>
              {lines.map((l, i) => {
                const unit = t.units[l.product.unit];
                const over = l.product.stock !== null && l.qty > l.product.stock;
                const unitMain = pick(l.unitUzs, l.unitUsd, display);
                const sumMain = pick(l.sumUzs, l.sumUsd, display);
                const sumOther = pick(l.sumUzs, l.sumUsd, other);
                return (
                  <tr key={l.product.id} className="border-b last:border-0 [&>td]:py-2">
                    <td className="text-muted-foreground">{i + 1}</td>
                    <td>
                      {locale === "ru" ? l.product.nameRu : l.product.nameUz} <b className="whitespace-nowrap">{l.product.size}</b>
                      {l.overridden && (
                        <span className="ml-1 text-warning" title={t.calc.priceOverridden}>
                          *
                        </span>
                      )}
                    </td>
                    <td className={cn("tabular text-right whitespace-nowrap", over && "text-warning")}>
                      {formatNumber(l.qty, 3)} {unit}
                    </td>
                    <td className={cn("tabular hidden text-right whitespace-nowrap sm:table-cell", l.overridden && "text-warning")}>
                      {l.noPrice ? <i className="text-muted-foreground">{t.calc.noPrice}</i> : unitMain !== null ? formatNumber(unitMain) : "—"}
                    </td>
                    <td className="tabular text-right whitespace-nowrap">
                      <span className="font-semibold">{l.noPrice || sumMain === null ? "—" : formatNumber(sumMain)}</span>
                      {!l.noPrice && sumOther !== null && (
                        <span className="block text-[0.7rem] text-muted-foreground">≈ {formatIn(sumOther, other, t.currency)}</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="grid gap-3 px-5">
          {(zeroPrice > 0 || overStock || anyOverridden) && (
            <div className="grid gap-1 rounded-lg border border-warning/40 bg-warning/10 px-3 py-2 text-sm">
              {zeroPrice > 0 && (
                <p className="flex gap-2">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" />
                  {zeroPrice} {t.calc.zeroPriceWarning}
                </p>
              )}
              {overStock && (
                <p className="flex gap-2">
                  <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" />
                  {t.calc.stockWarning}
                </p>
              )}
              {anyOverridden && <p className="pl-6 text-xs">{t.calc.overriddenNote}</p>}
            </div>
          )}

          {/* Umumiy summa — ikkala valyutada */}
          <div className="metal-surface grid gap-1 rounded-lg border px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <span className="font-semibold">{t.calc.grandTotal}</span>
              <span className="metal-text tabular text-2xl font-black">
                {formatIn(display === "USD" ? totals.usd : totals.uzs, display, t.currency)}
              </span>
            </div>
            {rate && (
              <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
                <span className="tabular text-xs">
                  {t.calc.rateLine.replace("{rate}", formatNumber(rate.rate)).replace("{date}", rate.date.split("-").reverse().join("."))}
                </span>
                <span className="tabular font-semibold">≈ {formatIn(display === "USD" ? totals.uzs : totals.usd, other, t.currency)}</span>
              </div>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
            <div className="grid gap-1.5">
              <Label htmlFor="q-customer">{t.calc.customer}</Label>
              <Input id="q-customer" value={customer} onChange={(e) => setCustomer(e.target.value)} placeholder={t.calc.customerPlaceholder} maxLength={120} className="h-10" />
            </div>
            <div className="grid gap-1.5">
              <Label htmlFor="q-phone">{t.calc.phone}</Label>
              <Input id="q-phone" type="tel" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+998" maxLength={20} className="h-10" />
            </div>
            <div className="grid gap-1.5">
              <span className="text-sm font-medium">{t.calc.excelLang}</span>
              <div className="flex h-10 rounded-lg border p-0.5" role="radiogroup" aria-label={t.calc.excelLang}>
                {(["uz", "ru"] as const).map((l) => (
                  <button
                    key={l}
                    type="button"
                    role="radio"
                    aria-checked={excelLang === l}
                    onClick={() => setExcelLang(l)}
                    className={cn("flex-1 rounded-md px-3 text-sm font-bold", excelLang === l ? "metal-button" : "text-muted-foreground")}
                  >
                    {l.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        <DialogFooter className="mx-0 mb-0 gap-2 rounded-b-xl px-5 pb-5">
          <Button variant="outline" size="lg" className="h-11" onClick={() => onOpenChange(false)}>
            {t.calc.close}
          </Button>
          {canSave ? (
            savedNow ? (
              <Link
                href={`/cabinet/calculations/${savedNow.id}`}
                className={buttonVariants({ variant: "outline", size: "lg", className: "h-11 border-success/50 text-success" })}
              >
                <ExternalLink />
                {calcNumber(savedNow.number)} · {t.calc.open}
              </Link>
            ) : (
              <Button variant="outline" size="lg" className="h-11" onClick={save} disabled={saving || !lines.length}>
                <Save />
                {saving ? t.calc.saving : t.calc.save}
              </Button>
            )
          ) : (
            <Link href="/login?callbackUrl=%2F" className={buttonVariants({ variant: "outline", size: "lg", className: "h-11" })}>
              <LogIn />
              {t.calc.loginToSave}
            </Link>
          )}
          <Button size="lg" className="metal-button h-11 px-5 text-base font-semibold" onClick={download} disabled={busy || !lines.length}>
            <FileSpreadsheet />
            {busy ? t.calc.downloading : t.calc.download}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
