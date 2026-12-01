"use client";

import { useCallback, useSyncExternalStore } from "react";

// Kiritilgan miqdorlar (qoralama) shu brauzerning localStorage'ida saqlanadi:
// sahifa yangilansa yoki ilova yopilib ochilsa ham yo'qolmaydi.
// useSyncExternalStore: serverda bo'sh, brauzerda saqlangan qiymat — hydration xatosisiz.

type Draft = Record<string, string>;
const KEY = "km_calc_draft_v1";
const EMPTY: Draft = {};
const listeners = new Set<() => void>();
let cache: Draft | null = null;

function read(): Draft {
  if (cache === null) {
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? "{}");
      cache = parsed && typeof parsed === "object" ? (parsed as Draft) : {};
    } catch {
      cache = {};
    }
  }
  return cache;
}

function write(next: Draft) {
  cache = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {}
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useDraft() {
  const draft = useSyncExternalStore(subscribe, read, () => EMPTY);
  const update = useCallback((fn: (prev: Draft) => Draft) => write(fn(read())), []);
  return [draft, update] as const;
}

/** Kabinetdan "Kalkulyatorda ochish": qoralamani butunlay almashtiradi. */
export function replaceDraft(next: Draft) {
  write(next);
}
