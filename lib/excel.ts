// Excel (.xlsx) hisob-kitob faylini brauzerda yaratadi (exceljs faqat kerak bo'lganda yuklanadi).
// Narx va summalar ikkala valyutada: dollar ($) va so'm, Markaziy bank kursi bilan.
import { COMPANY } from "@/lib/company";
import { formatNumber } from "@/lib/calc";
import { formatRateDate } from "@/lib/currency";

export type ExcelRow = {
  name: string;
  size: string;
  unit: string;
  qty: number;
  /** Birlik narxi ($ / so'm). null — shu valyutada yo'q (kurs yo'q) */
  priceUsd: number | null;
  priceUzs: number | null;
  sumUsd: number | null;
  sumUzs: number | null;
  /** Narx umuman yo'q — "kelishiladi" */
  noPrice: boolean;
  /** Narx shu mijoz uchun qo'lda o'zgartirilgan */
  overridden: boolean;
  /** Narx qaysi valyutada belgilangan — summa shu valyutada hisoblanadi, ikkinchisi kurs orqali */
  currency: "UZS" | "USD";
};

export type ExcelLabels = {
  sheetTitle: string;
  date: string;
  customer: string;
  phone: string;
  colNo: string;
  colProduct: string;
  colSize: string;
  colUnit: string;
  colQty: string;
  colPriceUsd: string;
  colPriceUzs: string;
  colSumUsd: string;
  colSumUzs: string;
  grandTotal: string;
  note: string;
  noPrice: string;
  excelPhone: string;
  /** "… 1 USD = {rate} so'm ({date})" */
  rateLine: string;
  overriddenNote: string;
};

type Input = {
  rows: ExcelRow[];
  totalUzs: number;
  totalUsd: number;
  /** Hisob kursi; null — kurs yo'q */
  rate: { rate: number; date: string } | null;
  customer?: string;
  customerPhone?: string;
  labels: ExcelLabels;
  date?: Date;
};

const STEEL_DARK = "FF2B3038";
const STEEL_MID = "FFD5DAE0";
const STEEL_LIGHT = "FFF1F3F5";
const USD_FILL = "FFEAF4EE";
const UZS_FMT = "#,##0.##";
const USD_FMT = "#,##0.00##";
const QTY_FMT = "#,##0.###";
const LAST_COL = "I";

export async function buildQuoteWorkbook({
  rows,
  totalUzs,
  totalUsd,
  rate,
  customer,
  customerPhone,
  labels,
  date = new Date(),
}: Input): Promise<Blob> {
  const ExcelJS = (await import("exceljs")).default;
  const wb = new ExcelJS.Workbook();
  wb.creator = COMPANY.name;
  wb.created = date;

  const ws = wb.addWorksheet(labels.sheetTitle.slice(0, 31), {
    pageSetup: { paperSize: 9, orientation: "landscape", fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
    views: [{ state: "frozen", ySplit: 7 }],
  });

  // A №, B mahsulot, C o'lcham, D birlik, E miqdor, F narx $, G narx so'm, H summa $, I summa so'm
  ws.columns = [
    { key: "no", width: 5 },
    { key: "name", width: 32 },
    { key: "size", width: 18 },
    { key: "unit", width: 8 },
    { key: "qty", width: 11 },
    { key: "priceUsd", width: 13 },
    { key: "priceUzs", width: 16 },
    { key: "sumUsd", width: 15 },
    { key: "sumUzs", width: 19 },
  ];

  const thin = { style: "thin" as const, color: { argb: "FFB8BEC6" } };
  const border = { top: thin, left: thin, bottom: thin, right: thin };
  const merged = (row: number) => {
    ws.mergeCells(`A${row}:${LAST_COL}${row}`);
    return ws.getCell(`A${row}`);
  };

  // ── Sarlavha bloki
  const title = merged(1);
  title.value = "KHALID METALL";
  title.font = { bold: true, size: 18, color: { argb: "FFFFFFFF" } };
  title.fill = { type: "pattern", pattern: "solid", fgColor: { argb: STEEL_DARK } };
  title.alignment = { vertical: "middle", horizontal: "center" };
  ws.getRow(1).height = 30;

  const sub = merged(2);
  sub.value = `${labels.sheetTitle} · ${labels.date}: ${date.toLocaleString("ru-RU", { dateStyle: "short", timeStyle: "short", timeZone: "Asia/Tashkent" })}`;
  sub.font = { bold: true, size: 12 };
  sub.alignment = { horizontal: "center" };
  sub.fill = { type: "pattern", pattern: "solid", fgColor: { argb: STEEL_MID } };

  const contacts = merged(3);
  contacts.value = `${labels.excelPhone}: ${COMPANY.phones.join(", ")} · khalidmetall.uz`;
  contacts.font = { size: 10, color: { argb: "FF555B63" } };
  contacts.alignment = { horizontal: "center" };

  // 4-qator: kurs matni (A:G) + kursning o'zi alohida katakda (I4) — formulalar shunga tayanadi
  ws.mergeCells("A4:G4");
  const rateCell = ws.getCell("A4");
  rateCell.value = rate ? labels.rateLine.replace("{rate}", formatNumber(rate.rate)).replace("{date}", formatRateDate(rate.date)) : "";
  rateCell.font = { size: 10, bold: true, color: { argb: "FF2F6B45" } };
  rateCell.alignment = { horizontal: "right" };
  const RATE = "$I$4";
  if (rate) {
    const lbl = ws.getCell("H4");
    lbl.value = "1 USD =";
    lbl.alignment = { horizontal: "right" };
    lbl.font = { size: 10, color: { argb: "FF2F6B45" } };
    const rc = ws.getCell("I4");
    rc.value = rate.rate;
    rc.numFmt = "#,##0.00";
    rc.font = { bold: true, size: 10, color: { argb: "FF2F6B45" } };
    rc.fill = { type: "pattern", pattern: "solid", fgColor: { argb: USD_FILL } };
  }

  const cust = merged(5);
  const custParts = [customer && `${labels.customer}: ${customer}`, customerPhone && `${labels.phone}: ${customerPhone}`].filter(Boolean);
  cust.value = custParts.join("   ·   ");
  cust.font = { size: 11 };

  // ── Jadval sarlavhasi (7-qator)
  const headerRow = ws.getRow(7);
  headerRow.values = [
    labels.colNo,
    labels.colProduct,
    labels.colSize,
    labels.colUnit,
    labels.colQty,
    labels.colPriceUsd,
    labels.colPriceUzs,
    labels.colSumUsd,
    labels.colSumUzs,
  ];
  headerRow.height = 30;
  headerRow.eachCell((c) => {
    c.font = { bold: true, color: { argb: "FFFFFFFF" } };
    c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: STEEL_DARK } };
    c.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
    c.border = border;
  });

  // ── Qatorlar
  const first = 8;
  let anyOverridden = false;
  rows.forEach((r, i) => {
    const n = first + i;
    const row = ws.getRow(n);
    anyOverridden ||= r.overridden;
    row.getCell(1).value = i + 1;
    row.getCell(2).value = r.overridden ? `${r.name} *` : r.name;
    row.getCell(3).value = r.size;
    row.getCell(4).value = r.unit;
    row.getCell(5).value = r.qty;
    row.getCell(5).numFmt = QTY_FMT;

    if (r.noPrice) {
      row.getCell(6).value = labels.noPrice;
      row.getCell(7).value = labels.noPrice;
      row.getCell(8).value = 0;
      row.getCell(9).value = 0;
    } else {
      // Formulalar: summa ASL valyutada (miqdor × narx), ikkinchi valyuta — kurs katagi (I4) orqali.
      // Shunda Excel'dagi natija ilovadagi bilan tiyinigacha bir xil; miqdor/narx/kurs o'zgarsa — o'zi qayta hisoblanadi.
      if (r.priceUsd !== null) row.getCell(6).value = r.priceUsd;
      if (r.priceUzs !== null) row.getCell(7).value = r.priceUzs;
      if (r.currency === "USD") {
        row.getCell(8).value = { formula: `ROUND(E${n}*F${n},2)`, result: r.sumUsd ?? 0 };
        if (rate) row.getCell(9).value = { formula: `ROUND(H${n}*${RATE},2)`, result: r.sumUzs ?? 0 };
      } else {
        row.getCell(9).value = { formula: `ROUND(E${n}*G${n},2)`, result: r.sumUzs ?? 0 };
        if (rate) row.getCell(8).value = { formula: `ROUND(I${n}/${RATE},2)`, result: r.sumUsd ?? 0 };
      }
    }
    row.getCell(6).numFmt = USD_FMT;
    row.getCell(8).numFmt = USD_FMT;
    row.getCell(7).numFmt = UZS_FMT;
    row.getCell(9).numFmt = UZS_FMT;

    row.eachCell({ includeEmpty: true }, (c, col) => {
      c.border = border;
      if (col === 6 || col === 8) c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: USD_FILL } };
      else if (i % 2 === 1) c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: STEEL_LIGHT } };
      c.alignment =
        col >= 5
          ? { vertical: "middle", horizontal: "right" }
          : { vertical: "middle", horizontal: col <= 3 && col > 1 ? "left" : "center", wrapText: col === 2 };
      if (col === 2 && r.overridden) c.font = { color: { argb: "FF9A6700" } };
    });
  });

  // ── Umumiy summa (ikkala valyutada)
  const last = first + rows.length - 1;
  const totalRowNo = last + 1;
  ws.mergeCells(`A${totalRowNo}:G${totalRowNo}`);
  const totalLabel = ws.getCell(`A${totalRowNo}`);
  totalLabel.value = labels.grandTotal;
  totalLabel.alignment = { horizontal: "right", vertical: "middle" };
  totalLabel.font = { bold: true, size: 12 };
  const tUsd = ws.getCell(`H${totalRowNo}`);
  tUsd.value = rows.length ? { formula: `SUM(H${first}:H${last})`, result: totalUsd } : 0;
  tUsd.numFmt = USD_FMT;
  const tUzs = ws.getCell(`I${totalRowNo}`);
  tUzs.value = rows.length ? { formula: `SUM(I${first}:I${last})`, result: totalUzs } : 0;
  tUzs.numFmt = UZS_FMT;
  ws.getRow(totalRowNo).height = 24;
  for (const col of ["A", "H", "I"]) {
    const c = ws.getCell(`${col}${totalRowNo}`);
    c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: STEEL_MID } };
    c.border = border;
    if (col !== "A") c.font = { bold: true, size: 12 };
  }

  let noteRow = totalRowNo + 2;
  if (anyOverridden) {
    const ov = merged(noteRow++);
    ov.value = labels.overriddenNote;
    ov.font = { size: 9, color: { argb: "FF9A6700" } };
  }
  const note = merged(noteRow);
  note.value = labels.note;
  note.font = { italic: true, size: 9, color: { argb: "FF6B7280" } };

  const buffer = await wb.xlsx.writeBuffer();
  return new Blob([buffer], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function quoteFilename(date = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `Khalid-Metall-${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}_${pad(date.getHours())}-${pad(date.getMinutes())}.xlsx`;
}
