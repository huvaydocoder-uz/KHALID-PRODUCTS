// Qator narxini hisoblash — kalkulyator (brauzer) va saqlash (server) bir xil formuladan foydalanadi.
import { lineTotal, roundMoney } from "@/lib/calc";
import { toUsd, toUzs, type Currency } from "@/lib/currency";

/** Narxni joyida o'zgartirish (faqat ruxsati borlar uchun): qaysi valyutada qancha */
export type PriceOverride = { amount: number; currency: Currency };

export type PricedLine = {
  /** Birlik narxi so'mda / dollarda (kurs yo'q bo'lsa — null) */
  unitUzs: number | null;
  unitUsd: number | null;
  sumUzs: number | null;
  sumUsd: number | null;
  /** Narx qo'lda o'zgartirilganmi */
  overridden: boolean;
  /** Katalogdagi asl narx (so'mda) — nazorat uchun */
  baseUzs: number | null;
  baseUsd: number | null;
  /** Narx umuman yo'q ("kelishiladi") */
  noPrice: boolean;
  /** Narx qaysi valyutada belgilangan (asl yoki qo'lda kiritilgan) — summa shu valyutada hisoblanadi */
  currency: Currency;
};

/**
 * Bitta qatorning narxi va summasi.
 * override faqat u berilganda va amount > 0 bo'lsa ishlatiladi — huquqni chaqiruvchi tekshiradi.
 */
export function priceLine(
  product: { price: number; priceCurrency: Currency },
  qty: number,
  rate: number | null | undefined,
  override?: PriceOverride | null
): PricedLine {
  const baseUzs = product.price > 0 ? toUzs(product.price, product.priceCurrency, rate) : null;
  const baseUsd = product.price > 0 ? toUsd(product.price, product.priceCurrency, rate) : null;

  const useOverride = Boolean(override && override.amount > 0);
  const amount = useOverride ? override!.amount : product.price;
  const currency = useOverride ? override!.currency : product.priceCurrency;

  if (!(amount > 0)) {
    return { unitUzs: null, unitUsd: null, sumUzs: null, sumUsd: null, overridden: false, baseUzs, baseUsd, noPrice: true, currency };
  }
  // Summa ASL valyutada hisoblanadi, keyin bir marta aylantiriladi — sent/tiyin xatolari to'planmaydi.
  // (So'mdagi narxni avval $ ga aylantirib keyin ko'paytirish 120 donada $0,39 xato berardi.)
  const sumNative = lineTotal(qty, amount);
  return {
    unitUzs: toUzs(amount, currency, rate),
    unitUsd: toUsd(amount, currency, rate, 4),
    sumUzs: toUzs(sumNative, currency, rate),
    sumUsd: toUsd(sumNative, currency, rate),
    overridden: useOverride,
    baseUzs,
    baseUsd,
    noPrice: false,
    currency,
  };
}

/** Qatorlar yig'indisi ikkala valyutada (konvertatsiya qilib bo'lmagan qatorlar hisobga olinmaydi). */
export function sumLines(lines: Pick<PricedLine, "sumUzs" | "sumUsd">[]): { uzs: number; usd: number } {
  return {
    uzs: roundMoney(lines.reduce((s, l) => s + (l.sumUzs ?? 0), 0)),
    usd: roundMoney(lines.reduce((s, l) => s + (l.sumUsd ?? 0), 0)),
  };
}
