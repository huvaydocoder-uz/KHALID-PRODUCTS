// Valyuta konvertatsiyasi — sof funksiyalar (klient ham, server ham ishlatadi).
// Kurs: 1 USD = rate so'm (O'zbekiston Markaziy banki, cbu.uz).
import { formatNumber, roundTo } from "@/lib/calc";

export type Currency = "UZS" | "USD";
export const CURRENCIES: Currency[] = ["UZS", "USD"];

export type RateInfo = {
  /** 1 USD necha so'm */
  rate: number;
  /** CBU e'lon qilgan sana, YYYY-MM-DD */
  date: string;
  /** cbu — hozir olindi; saved — CBU ishlamadi, bazadagi oxirgi kurs */
  source: "cbu" | "saved";
} | null;

/** Har qanday summani so'mga o'tkazadi (2 xona). USD uchun kurs bo'lmasa — null. */
export function toUzs(amount: number, currency: Currency, rate: number | null | undefined, decimals = 2): number | null {
  if (currency === "UZS") return roundTo(amount, decimals);
  if (!rate || rate <= 0) return null;
  return roundTo(amount * rate, decimals);
}

/**
 * Har qanday summani dollarga o'tkazadi. Kurs bo'lmasa — null.
 * Birlik narxi uchun decimals=4 ishlatiladi (sentlar to'planib xato bermasin), summa uchun — 2.
 */
export function toUsd(amount: number, currency: Currency, rate: number | null | undefined, decimals = 2): number | null {
  if (currency === "USD") return roundTo(amount, decimals);
  if (!rate || rate <= 0) return null;
  return roundTo(amount / rate, decimals);
}

export function convert(amount: number, from: Currency, to: Currency, rate: number | null | undefined): number | null {
  return to === "UZS" ? toUzs(amount, from, rate) : toUsd(amount, from, rate);
}

/** 1234.5 → "$1 234,50" */
export function formatUsd(n: number): string {
  return `$${new Intl.NumberFormat("ru-RU", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n).replace(/ | /g, " ")}`;
}

/** Valyutaga mos formatlash: so'm — "1 234 so'm", USD — "$1 234,50" */
export function formatIn(n: number, currency: Currency, somLabel: string): string {
  return currency === "USD" ? formatUsd(n) : `${formatNumber(n)} ${somLabel}`;
}

/** "2026-12-05" → "05.12.2026" */
export function formatRateDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  return d && m && y ? `${d}.${m}.${y}` : iso;
}
