// Hisob-kitob uchun sof funksiyalar — klientda ham, serverda ham (saqlashda) bir xil ishlaydi.

/** "1 250,5" / "12,5" / "12.5" → 12.5. Noto'g'ri yoki manfiy qiymat → null. */
export function parseQty(raw: string | undefined | null): number | null {
  if (!raw) return null;
  const cleaned = raw.replace(/\s/g, "").replace(",", ".");
  if (!/^\d*\.?\d*$/.test(cleaned) || cleaned === "" || cleaned === ".") return null;
  const n = Number(cleaned);
  return Number.isFinite(n) && n > 0 ? Math.round(n * 1000) / 1000 : null;
}

/** Pul: 2 xonagacha yaxlitlash (float xatolarisiz). */
export const roundMoney = (n: number) => Math.round((n + Number.EPSILON) * 100) / 100;

export const lineTotal = (qty: number, price: number) => roundMoney(qty * price);

/** 1234567.5 → "1 234 567,5" (bo'shliq bilan guruhlash, UZ/RU uchun odatiy). */
export function formatNumber(n: number, maxFractionDigits = 2): string {
  return new Intl.NumberFormat("ru-RU", { maximumFractionDigits: maxFractionDigits }).format(n).replace(/ | /g, " ");
}

export function formatMoney(n: number, currency: string): string {
  return `${formatNumber(n)} ${currency}`;
}

/** Qidiruv uchun normallashtirish: "40х20*1,5" va "40×20×1.5" bir xil topiladi. */
export function normalizeSearch(s: string): string {
  return s
    .toLowerCase()
    .replace(/[×х*xX]/g, "x")
    .replace(/[/]/g, "x")
    .replace(/,/g, ".")
    .replace(/[øØ№]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}
