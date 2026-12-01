"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { AlertTriangle, ExternalLink, FileSpreadsheet, LogIn, Save } from "lucide-react";
import { saveCalculation } from "@/actions/calculations";
import type { CatalogProduct } from "@/lib/catalog";
import { formatMoney, formatNumber } from "@/lib/calc";
import { buildQuoteWorkbook, downloadBlob, quoteFilename } from "@/lib/excel";
import { calcNumber, excelLabelsFrom, type BothCalcLabels } from "@/lib/i18n/calc-labels";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

export type SummaryLine = { product: CatalogProduct; qty: number; sum: number };

type Props = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lines: SummaryLine[];
  total: number;
  locale: "uz" | "ru";
  labels: BothCalcLabels;
  canSave: boolean;
};

export function SummaryDialog({ open, onOpenChange, lines, total, locale, labels, canSave }: Props) {
  const t = labels[locale];
  const [excelLang, setExcelLang] = useState<"uz" | "ru">(locale);
  const [customer, setCustomer] = useState("");
  const [phone, setPhone] = useState("");
  const [busy, setBusy] = useState(false);
  const [saving, startSaving] = useTransition();
  const [saved, setSaved] = useState<{ id: string; number: number; key: string } | null>(null);

  // Ro'yxat o'zgarsa, "saqlandi" belgisi eskiradi
  const linesKey = lines.map((l) => `${l.product.id}:${l.qty}`).join("|");
  const savedNow = saved && saved.key === linesKey ? saved : null;

  function save() {
    startSaving(async () => {
      const res = await saveCalculation({
        customerName: customer,
        customerPhone: phone,
        locale,
        items: lines.map((l) => ({ productId: l.product.id, quantity: l.qty })),
      });
      if (res.ok) {
        setSaved({ ...res.data, key: linesKey });
        toast.success(`${t.calc.savedAs}: ${calcNumber(res.data.number)}`);
      } else {
        toast.error(t.errors[res.fieldErrors?.customerPhone ?? res.fieldErrors?.customerName ?? res.error] ?? t.errors.generic);
      }
    });
  }

  const zeroPrice = lines.filter((l) => l.product.price <= 0).length;
  const overStock = lines.some((l) => l.product.stock !== null && l.qty > l.product.stock);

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
          price: l.product.price,
          sum: l.sum,
        })),
        total,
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
                <th className="hidden text-right sm:table-cell">{t.calc.colPrice}</th>
                <th className="text-right">{t.calc.colSum}</th>
              </tr>
            </thead>
            <tbody>
              {lines.map((l, i) => {
                const unit = t.units[l.product.unit];
                const over = l.product.stock !== null && l.qty > l.product.stock;
                return (
                  <tr key={l.product.id} className="border-b last:border-0 [&>td]:py-2">
                    <td className="text-muted-foreground">{i + 1}</td>
                    <td>
                      {locale === "ru" ? l.product.nameRu : l.product.nameUz}{" "}
                      <b className="whitespace-nowrap">{l.product.size}</b>
                    </td>
                    <td className={cn("tabular text-right whitespace-nowrap", over && "text-warning")}>
                      {formatNumber(l.qty, 3)} {unit}
                    </td>
                    <td className="tabular hidden text-right whitespace-nowrap sm:table-cell">
                      {l.product.price > 0 ? formatNumber(l.product.price) : <i className="text-muted-foreground">{t.calc.noPrice}</i>}
                    </td>
                    <td className="tabular text-right font-semibold whitespace-nowrap">{l.product.price > 0 ? formatNumber(l.sum) : "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="grid gap-3 px-5">
          {(zeroPrice > 0 || overStock) && (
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
            </div>
          )}

          <div className="metal-surface flex items-center justify-between rounded-lg border px-4 py-3">
            <span className="font-semibold">{t.calc.grandTotal}</span>
            <span className="metal-text tabular text-2xl font-black">{formatMoney(total, t.currency)}</span>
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
