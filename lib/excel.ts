// Excel (.xlsx) hisob-kitob faylini brauzerda yaratadi (exceljs faqat kerak bo'lganda yuklanadi).
import { COMPANY } from "@/lib/company";

export type ExcelRow = {
  name: string;
  size: string;
  unit: string;
  qty: number;
  price: number;
  sum: number;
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
  colPrice: string;
  colSum: string;
  grandTotal: string;
  note: string;
  currency: string;
  noPrice: string;
  excelPhone: string;
};

type Input = {
  rows: ExcelRow[];
  total: number;
  customer?: string;
  customerPhone?: string;
  labels: ExcelLabels;
  date?: Date;
};

const STEEL_DARK = "FF2B3038";
const STEEL_MID = "FFD5DAE0";
const STEEL_LIGHT = "FFF1F3F5";
const MONEY_FMT = '#,##0.##';
const QTY_FMT = '#,##0.###';

export async function buildQuoteWorkbook({ rows, total, customer, customerPhone, labels, date = new Date() }: Input): Promise<Blob> {
  const ExcelJS = (await import("exceljs")).default;
  const wb = new ExcelJS.Workbook();
  wb.creator = COMPANY.name;
  wb.created = date;

  const ws = wb.addWorksheet(labels.sheetTitle.slice(0, 31), {
    pageSetup: { paperSize: 9, orientation: "portrait", fitToPage: true, fitToWidth: 1, fitToHeight: 0 },
    views: [{ state: "frozen", ySplit: 6 }],
  });

  ws.columns = [
    { key: "no", width: 5 },
    { key: "name", width: 34 },
    { key: "size", width: 20 },
    { key: "unit", width: 9 },
    { key: "qty", width: 12 },
    { key: "price", width: 16 },
    { key: "sum", width: 18 },
  ];

  const thin = { style: "thin" as const, color: { argb: "FFB8BEC6" } };
  const border = { top: thin, left: thin, bottom: thin, right: thin };

  // ── Sarlavha bloki
  ws.mergeCells("A1:G1");
  const title = ws.getCell("A1");
  title.value = "KHALID METALL";
  title.font = { bold: true, size: 18, color: { argb: "FFFFFFFF" } };
  title.fill = { type: "pattern", pattern: "solid", fgColor: { argb: STEEL_DARK } };
  title.alignment = { vertical: "middle", horizontal: "center" };
  ws.getRow(1).height = 30;

  ws.mergeCells("A2:G2");
  const sub = ws.getCell("A2");
  sub.value = `${labels.sheetTitle} · ${labels.date}: ${date.toLocaleString("ru-RU", { dateStyle: "short", timeStyle: "short" })}`;
  sub.font = { bold: true, size: 12 };
  sub.alignment = { horizontal: "center" };
  sub.fill = { type: "pattern", pattern: "solid", fgColor: { argb: STEEL_MID } };

  ws.mergeCells("A3:G3");
  const contacts = ws.getCell("A3");
  contacts.value = `${labels.excelPhone}: ${COMPANY.phones.join(", ")} · khalidmetall.uz`;
  contacts.font = { size: 10, color: { argb: "FF555B63" } };
  contacts.alignment = { horizontal: "center" };

  ws.mergeCells("A4:G4");
  const cust = ws.getCell("A4");
  const custParts = [customer && `${labels.customer}: ${customer}`, customerPhone && `${labels.phone}: ${customerPhone}`].filter(Boolean);
  cust.value = custParts.join("   ·   ");
  cust.font = { size: 11 };

  // ── Jadval sarlavhasi (6-qator)
  const headerRow = ws.getRow(6);
  headerRow.values = [
    labels.colNo,
    labels.colProduct,
    labels.colSize,
    labels.colUnit,
    labels.colQty,
    `${labels.colPrice}, ${labels.currency}`,
    `${labels.colSum}, ${labels.currency}`,
  ];
  headerRow.height = 22;
  headerRow.eachCell((c) => {
    c.font = { bold: true, color: { argb: "FFFFFFFF" } };
    c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: STEEL_DARK } };
    c.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
    c.border = border;
  });

  // ── Qatorlar
  const first = 7;
  rows.forEach((r, i) => {
    const n = first + i;
    const row = ws.getRow(n);
    row.getCell(1).value = i + 1;
    row.getCell(2).value = r.name;
    row.getCell(3).value = r.size;
    row.getCell(4).value = r.unit;
    row.getCell(5).value = r.qty;
    row.getCell(5).numFmt = QTY_FMT;
    if (r.price > 0) {
      row.getCell(6).value = r.price;
      row.getCell(6).numFmt = MONEY_FMT;
      // Formula — Excel'da miqdor/narx o'zgartirilsa summa o'zi qayta hisoblanadi
      row.getCell(7).value = { formula: `E${n}*F${n}`, result: r.sum };
    } else {
      row.getCell(6).value = labels.noPrice;
      row.getCell(7).value = 0;
    }
    row.getCell(7).numFmt = MONEY_FMT;
    row.eachCell({ includeEmpty: true }, (c, col) => {
      c.border = border;
      if (i % 2 === 1) c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: STEEL_LIGHT } };
      c.alignment = { vertical: "middle", horizontal: col === 2 ? "left" : col === 3 ? "left" : "center", wrapText: col === 2 };
      if (col >= 5) c.alignment = { vertical: "middle", horizontal: "right" };
    });
  });

  // ── Umumiy summa
  const last = first + rows.length - 1;
  const totalRowNo = last + 1;
  ws.mergeCells(`A${totalRowNo}:F${totalRowNo}`);
  const totalLabel = ws.getCell(`A${totalRowNo}`);
  totalLabel.value = labels.grandTotal;
  totalLabel.alignment = { horizontal: "right", vertical: "middle" };
  totalLabel.font = { bold: true, size: 12 };
  const totalCell = ws.getCell(`G${totalRowNo}`);
  totalCell.value = rows.length ? { formula: `SUM(G${first}:G${last})`, result: total } : 0;
  totalCell.numFmt = MONEY_FMT;
  totalCell.font = { bold: true, size: 12 };
  ws.getRow(totalRowNo).height = 24;
  for (const col of ["A", "G"]) {
    const c = ws.getCell(`${col}${totalRowNo}`);
    c.fill = { type: "pattern", pattern: "solid", fgColor: { argb: STEEL_MID } };
    c.border = border;
  }

  ws.mergeCells(`A${totalRowNo + 2}:G${totalRowNo + 2}`);
  const note = ws.getCell(`A${totalRowNo + 2}`);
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
