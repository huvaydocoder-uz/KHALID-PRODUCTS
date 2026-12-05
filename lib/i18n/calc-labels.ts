// Kalkulyator va Excel uchun matnlar to'plami (server ham, client ham ishlata oladi).
import { dictionaries, type Dictionary } from "@/lib/i18n/dictionaries";
import type { ExcelLabels } from "@/lib/excel";

export type CalcLabels = Pick<Dictionary, "calc" | "units" | "errors"> & { currency: string };
export type BothCalcLabels = { uz: CalcLabels; ru: CalcLabels };

export function pickCalcLabels(l: "uz" | "ru"): CalcLabels {
  return { calc: dictionaries[l].calc, units: dictionaries[l].units, errors: dictionaries[l].errors, currency: dictionaries[l].common.currency };
}

export const bothCalcLabels = (): BothCalcLabels => ({ uz: pickCalcLabels("uz"), ru: pickCalcLabels("ru") });

const stripOptional = (s: string) => s.replace(/\s*\(.*\)$/, "");

export function excelLabelsFrom(L: CalcLabels): ExcelLabels {
  return {
    sheetTitle: L.calc.sheetTitle,
    date: L.calc.date,
    customer: stripOptional(L.calc.customer),
    phone: stripOptional(L.calc.phone),
    colNo: L.calc.colNo,
    colProduct: L.calc.colProduct,
    colSize: L.calc.colSize,
    colUnit: L.calc.colUnit,
    colQty: L.calc.colQty,
    colPriceUsd: L.calc.colPriceUsd,
    colPriceUzs: L.calc.colPriceUzs,
    colSumUsd: L.calc.colSumUsd,
    colSumUzs: L.calc.colSumUzs,
    grandTotal: L.calc.grandTotal,
    note: L.calc.excelNote,
    noPrice: L.calc.noPrice,
    excelPhone: L.calc.excelPhone,
    rateLine: L.calc.excelRateLine,
    overriddenNote: L.calc.overriddenNote,
  };
}

/** KM-000123 */
export const calcNumber = (n: number) => `KM-${String(n).padStart(6, "0")}`;
