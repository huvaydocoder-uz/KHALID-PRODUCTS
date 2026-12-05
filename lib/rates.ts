import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/db";
import type { RateInfo } from "@/lib/currency";

export const RATES_TAG = "rates";
const CBU_URL = "https://cbu.uz/uz/arkhiv-kursov-valyut/json/USD/";

// CBU javobi: [{ "Ccy": "USD", "Rate": "12084.47", "Date": "05.12.2026", ... }]
const cbuSchema = z
  .array(
    z.object({
      Ccy: z.literal("USD"),
      Rate: z.string(),
      Date: z.string().regex(/^\d{2}\.\d{2}\.\d{4}$/),
    })
  )
  .min(1);

/** "05.12.2026" → Date (UTC yarim tun) */
function parseCbuDate(s: string): Date {
  const [d, m, y] = s.split(".").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}
const isoDate = (d: Date) => d.toISOString().slice(0, 10);

/**
 * Joriy USD kursi (Markaziy bank). Serverda 1 soat keshlanadi.
 * CBU javob bermasa yoki noto'g'ri javob bersa — bazadagi oxirgi saqlangan kurs qaytadi.
 * Hech qanday kurs bo'lmasa — null (dollardagi narxlar so'mga aylantirilmaydi).
 */
export async function getUsdRate(): Promise<RateInfo> {
  "use cache";
  cacheTag(RATES_TAG);
  cacheLife("hours");

  try {
    const res = await fetch(CBU_URL, { signal: AbortSignal.timeout(6000), headers: { accept: "application/json" } });
    if (!res.ok) throw new Error(`CBU HTTP ${res.status}`);
    const [usd] = cbuSchema.parse(await res.json());
    const rate = Number(usd.Rate);
    if (!Number.isFinite(rate) || rate <= 0) throw new Error("CBU rate invalid");
    const date = parseCbuDate(usd.Date);

    // Tarixga yozamiz — keyinroq CBU ishlamasa, shu kurs ishlatiladi
    await db.exchangeRate.upsert({
      where: { currency_date: { currency: "USD", date } },
      update: { rate },
      create: { currency: "USD", rate, date },
    });
    return { rate, date: isoDate(date), source: "cbu" };
  } catch (err) {
    console.error("[rates] CBU kursini olib bo'lmadi, saqlangan kurs ishlatiladi:", err);
    const last = await db.exchangeRate.findFirst({ where: { currency: "USD" }, orderBy: { date: "desc" } });
    return last ? { rate: Number(last.rate), date: isoDate(last.date), source: "saved" } : null;
  }
}
