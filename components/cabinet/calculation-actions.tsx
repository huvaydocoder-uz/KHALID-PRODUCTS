"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Calculator, FileSpreadsheet, Trash2 } from "lucide-react";
import { deleteCalculation, updateCalculationStatus } from "@/actions/calculations";
import { buildQuoteWorkbook, downloadBlob, quoteFilename } from "@/lib/excel";
import { calcNumber, excelLabelsFrom, type BothCalcLabels } from "@/lib/i18n/calc-labels";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import type { CalcStatus, CalculationDetail } from "@/lib/data/calculations";
import { replaceDraft } from "@/components/calculator/draft-store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

type Props = {
  calc: Pick<
    CalculationDetail,
    "id" | "number" | "status" | "total" | "totalUsd" | "usdRate" | "rateDate" | "customerName" | "customerPhone" | "items"
  > & {
    createdAt: string;
  };
  locale: "uz" | "ru";
  labels: BothCalcLabels;
  t: Pick<Dictionary, "cabinet" | "statuses" | "errors">;
};

const STATUSES: CalcStatus[] = ["DRAFT", "SENT", "CONFIRMED", "CANCELLED"];

export function CalculationActions({ calc, locale, labels, t }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [excelBusy, setExcelBusy] = useState(false);
  const [excelLang, setExcelLang] = useState<"uz" | "ru">(locale);

  function changeStatus(status: CalcStatus) {
    startTransition(async () => {
      const res = await updateCalculationStatus({ id: calc.id, status });
      if (res.ok) toast.success(`${t.cabinet.statusChanged}: ${t.statuses[status]}`);
      else toast.error(t.errors[res.error]);
    });
  }

  function remove() {
    if (!window.confirm(t.cabinet.deleteConfirm)) return;
    startTransition(async () => {
      // Muvaffaqiyatda server o'zi ro'yxatga yo'naltiradi
      const res = await deleteCalculation({ id: calc.id });
      if (res && !res.ok) toast.error(t.errors[res.error]);
    });
  }

  function openInCalculator() {
    const draft: Record<string, string> = {};
    for (const i of calc.items) if (i.productId) draft[i.productId] = String(i.quantity);
    replaceDraft(draft);
    router.push("/");
  }

  async function downloadExcel() {
    setExcelBusy(true);
    try {
      const L = labels[excelLang];
      const blob = await buildQuoteWorkbook({
        // Saqlangan "snapshot" narxlar bilan — hisob qanday saqlangan bo'lsa, shunday chiqadi
        rows: calc.items.map((i) => ({
          name: excelLang === "ru" ? i.nameRu : i.nameUz,
          size: i.size ?? "",
          unit: L.units[i.unit],
          qty: i.quantity,
          priceUzs: i.unitPrice > 0 ? i.unitPrice : null,
          priceUsd: i.unitPriceUsd,
          sumUzs: i.unitPrice > 0 ? i.lineTotal : null,
          sumUsd: i.lineTotalUsd,
          noPrice: i.unitPrice <= 0 && !i.unitPriceUsd,
          overridden: i.priceOverridden,
          currency: i.priceCurrency,
        })),
        totalUzs: calc.total,
        totalUsd: calc.totalUsd ?? 0,
        // Saqlangan paytdagi kurs — hisob keyin ham o'zgarmaydi
        rate: calc.usdRate && calc.rateDate ? { rate: calc.usdRate, date: calc.rateDate } : null,
        customer: calc.customerName ?? undefined,
        customerPhone: calc.customerPhone ?? undefined,
        labels: { ...excelLabelsFrom(L), sheetTitle: `${L.calc.sheetTitle} ${calcNumber(calc.number)}` },
        date: new Date(calc.createdAt),
      });
      downloadBlob(blob, `${calcNumber(calc.number)}_${quoteFilename(new Date(calc.createdAt))}`);
      toast.success(L.calc.excelReady);
    } catch (e) {
      console.error(e);
      toast.error(labels[locale].calc.excelError);
    } finally {
      setExcelBusy(false);
    }
  }

  return (
    <section className="grid gap-3 rounded-xl border bg-card p-4 shadow-sm">
      {/* Holat */}
      <div className="flex flex-wrap items-center gap-2" role="radiogroup" aria-label={t.cabinet.colStatus}>
        <span className="mr-1 text-sm font-medium">{t.cabinet.colStatus}:</span>
        {STATUSES.map((s) => (
          <button
            key={s}
            type="button"
            role="radio"
            aria-checked={calc.status === s}
            disabled={pending}
            onClick={() => changeStatus(s)}
            className={cn(
              "h-9 rounded-full border px-3.5 text-sm font-medium transition-colors disabled:opacity-60",
              calc.status === s ? "metal-button" : "bg-background hover:bg-muted"
            )}
          >
            {t.statuses[s]}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center gap-2 border-t pt-3">
        <div className="flex h-10 rounded-lg border p-0.5" role="radiogroup" aria-label="Excel">
          {(["uz", "ru"] as const).map((l) => (
            <button
              key={l}
              type="button"
              role="radio"
              aria-checked={excelLang === l}
              onClick={() => setExcelLang(l)}
              className={cn("rounded-md px-3 text-sm font-bold", excelLang === l ? "metal-button" : "text-muted-foreground")}
            >
              {l.toUpperCase()}
            </button>
          ))}
        </div>
        <Button size="lg" className="metal-button h-10 px-4" onClick={downloadExcel} disabled={excelBusy}>
          <FileSpreadsheet />
          {t.cabinet.downloadExcel}
        </Button>
        <Button variant="outline" size="lg" className="h-10" onClick={openInCalculator} title={t.cabinet.openInCalcHint}>
          <Calculator />
          {t.cabinet.openInCalc}
        </Button>
        <Button variant="destructive" size="lg" className="ml-auto h-10" onClick={remove} disabled={pending}>
          <Trash2 />
          {t.cabinet.delete}
        </Button>
      </div>
    </section>
  );
}
