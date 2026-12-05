"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { Currency } from "@/lib/currency";

// Kalkulyator qoralamasi shu brauzerning localStorage'ida saqlanadi:
// sahifa yangilansa yoki ilova yopilib ochilsa ham yo'qolmaydi.
// useSyncExternalStore: serverda bo'sh qiymat, brauzerda saqlangani — hydration xatosisiz.

function createLocalStore<T>(key: string, empty: T, isValid: (v: unknown) => v is T) {
  const listeners = new Set<() => void>();
  let cache: T | null = null;

  const read = (): T => {
    if (cache === null) {
      try {
        const raw = localStorage.getItem(key);
        const parsed: unknown = raw === null ? empty : JSON.parse(raw);
        cache = isValid(parsed) ? parsed : empty;
      } catch {
        cache = empty;
      }
    }
    return cache;
  };
  const write = (next: T) => {
    cache = next;
    try {
      localStorage.setItem(key, JSON.stringify(next));
    } catch {}
    listeners.forEach((l) => l());
  };
  const subscribe = (l: () => void) => {
    listeners.add(l);
    return () => listeners.delete(l);
  };

  function useStore() {
    const value = useSyncExternalStore(subscribe, read, () => empty);
    const update = useCallback((fn: (prev: T) => T) => write(fn(read())), []);
    return [value, update] as const;
  }
  return { useStore, write };
}

const isRecord = (v: unknown): v is Record<string, unknown> => Boolean(v) && typeof v === "object" && !Array.isArray(v);

// ── Miqdorlar: { productId: "12,5" }
type Draft = Record<string, string>;
const draftStore = createLocalStore<Draft>("km_calc_draft_v1", {}, (v): v is Draft => isRecord(v));
export const useDraft = draftStore.useStore;
/** Kabinetdan "Kalkulyatorda ochish": qoralamani butunlay almashtiradi. */
export const replaceDraft = (next: Draft) => draftStore.write(next);

// ── Qo'lda o'zgartirilgan narxlar (faqat ruxsati borlar): { productId: { raw: "12,5", currency } }
// Matn holida saqlanadi — "12," yozilayotganda vergul yo'qolmasin.
export type OverrideDraft = { raw: string; currency: Currency };
type Overrides = Record<string, OverrideDraft>;
const overrideStore = createLocalStore<Overrides>("km_calc_prices_v1", {}, (v): v is Overrides => isRecord(v));
export const useOverrides = overrideStore.useStore;
export const replaceOverrides = (next: Overrides) => overrideStore.write(next);

// ── Ko'rsatish valyutasi
const currencyStore = createLocalStore<Currency>("km_calc_currency_v1", "UZS", (v): v is Currency => v === "UZS" || v === "USD");
export const useDisplayCurrency = currencyStore.useStore;
