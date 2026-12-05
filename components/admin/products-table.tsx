"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Check, Loader2, Pencil, Trash2 } from "lucide-react";
import { deleteProduct, quickUpdateProduct } from "@/actions/products";
import type { AdminProduct } from "@/lib/data/admin";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { formatNumber } from "@/lib/calc";
import { convert, formatIn } from "@/lib/currency";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type T = Pick<Dictionary, "admin" | "units" | "errors">;

export function ProductsTable({
  rows,
  locale,
  t,
  highlightId,
  rate,
}: {
  rows: AdminProduct[];
  locale: "uz" | "ru";
  t: T;
  highlightId?: string;
  /** 1 USD = rate so'm (CBU) */
  rate: number | null;
}) {
  return (
    <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
      <table className="w-full min-w-[44rem] text-sm">
        <thead className="metal-surface text-xs text-muted-foreground uppercase">
          <tr className="[&>th]:px-3 [&>th]:py-2.5 [&>th]:text-left [&>th]:font-semibold">
            <th>{t.admin.products}</th>
            <th className="w-56 text-right!">{t.admin.price.replace(/\s*\(.*\)$/, "")}</th>
            <th className="w-36 text-right!">{t.admin.stock}</th>
            <th className="w-24 text-center!">{t.admin.available.replace(/\s*\(.*\)$/, "")}</th>
            <th className="w-24 text-right!">{t.admin.colActions}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((p, i) => {
            const cat = locale === "ru" ? p.categoryRu : p.categoryUz;
            const prev = i > 0 ? (locale === "ru" ? rows[i - 1].categoryRu : rows[i - 1].categoryUz) : null;
            return (
              <Row key={p.id} p={p} t={t} locale={locale} categoryHeader={cat !== prev ? cat : null} highlight={p.id === highlightId} rate={rate} />
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function Row({
  p,
  t,
  locale,
  categoryHeader,
  highlight,
  rate,
}: {
  p: AdminProduct;
  t: T;
  locale: "uz" | "ru";
  categoryHeader: string | null;
  highlight: boolean;
  rate: number | null;
}) {
  const [pending, start] = useTransition();
  const unit = t.units[p.unit];

  function setCurrency(value: "UZS" | "USD") {
    start(async () => {
      const res = await quickUpdateProduct({ id: p.id, field: "priceCurrency", value });
      if (!res.ok) toast.error(t.errors[res.error ?? "generic"]);
    });
  }
  const other = p.priceCurrency === "USD" ? "UZS" : "USD";
  const converted = p.price > 0 ? convert(p.price, p.priceCurrency, other, rate) : null;

  function toggleAvailable() {
    start(async () => {
      const res = await quickUpdateProduct({ id: p.id, field: "isAvailable", value: !p.isAvailable });
      if (!res.ok) toast.error(t.errors[res.error ?? "generic"]);
    });
  }

  function remove() {
    if (!window.confirm(`${t.admin.deleteProductConfirm}\n\n${p.nameUz} ${p.size ?? ""}`)) return;
    start(async () => {
      const res = await deleteProduct({ id: p.id });
      if (res.ok) toast.success(t.admin.deleted);
      else toast.error(t.errors[res.error ?? "generic"]);
    });
  }

  return (
    <>
      {categoryHeader && (
        <tr className="bg-muted/60">
          <td colSpan={5} className="px-3 py-1.5 text-xs font-bold tracking-wide uppercase">
            {categoryHeader}
          </td>
        </tr>
      )}
      <tr className={cn("border-t", !p.isAvailable && "opacity-60", highlight && "bg-success/10", pending && "opacity-50")}>
        <td className="px-3 py-2">
          <div className="font-medium">
            {locale === "ru" ? p.nameRu : p.nameUz} {p.size && <b className="whitespace-nowrap">{p.size}</b>}
          </div>
          {p.note && <span className="rounded bg-secondary px-1.5 py-0.5 text-xs">{p.note}</span>}
        </td>
        <td className="px-2 py-1.5">
          <div className="flex items-start gap-1">
            <div className="min-w-0 flex-1">
              <QuickNumber id={p.id} field="price" value={p.price} suffix={`/${unit}`} t={t} emptyAsZero />
            </div>
            <select
              value={p.priceCurrency}
              onChange={(e) => setCurrency(e.target.value as "UZS" | "USD")}
              disabled={pending}
              aria-label={t.admin.currency}
              title={t.admin.currencyHint}
              className={cn(
                "h-9 shrink-0 rounded-lg border px-1.5 text-xs font-bold",
                p.priceCurrency === "USD" ? "border-success/50 bg-success/10 text-success" : "bg-background"
              )}
            >
              <option value="UZS">{"so'm"}</option>
              <option value="USD">$</option>
            </select>
          </div>
          {converted !== null && (
            <div className="tabular mt-0.5 pr-12 text-right text-[0.7rem] text-muted-foreground">≈ {formatIn(converted, other, "so'm")}</div>
          )}
        </td>
        <td className="px-2 py-1.5">
          <QuickNumber id={p.id} field="stock" value={p.stock} suffix={unit} t={t} />
        </td>
        <td className="px-2 py-1.5 text-center">
          <button
            type="button"
            role="switch"
            aria-checked={p.isAvailable}
            aria-label={t.admin.available}
            onClick={toggleAvailable}
            disabled={pending}
            className={cn(
              "relative inline-flex h-6 w-11 items-center rounded-full border transition-colors",
              p.isAvailable ? "metal-button" : "bg-muted"
            )}
          >
            <span className={cn("inline-block size-4 rounded-full bg-background shadow transition-transform", p.isAvailable ? "translate-x-5" : "translate-x-1")} />
          </button>
        </td>
        <td className="px-2 py-1.5">
          <div className="flex justify-end gap-1">
            <Link href={`/admin/products/${p.id}`} className={buttonVariants({ variant: "ghost", size: "icon" })} aria-label={t.admin.edit} title={t.admin.edit}>
              <Pencil />
            </Link>
            <Button variant="ghost" size="icon" onClick={remove} disabled={pending} aria-label={t.admin.delete} title={t.admin.delete} className="text-destructive">
              <Trash2 />
            </Button>
          </div>
        </td>
      </tr>
    </>
  );
}

/** Jadvaldagi raqam maydoni: Enter yoki maydondan chiqishda saqlanadi. Esc — bekor qilish. */
function QuickNumber({
  id,
  field,
  value,
  suffix,
  t,
  emptyAsZero = false,
}: {
  id: string;
  field: "price" | "stock";
  value: number | null;
  suffix: string;
  t: T;
  emptyAsZero?: boolean;
}) {
  const initial = value === null || (emptyAsZero && value === 0) ? "" : String(value);
  const [draft, setDraft] = useState(initial);
  const [lastSaved, setLastSaved] = useState(initial);
  const [state, setState] = useState<"idle" | "saving" | "saved">("idle");
  const [pending, start] = useTransition();

  // Server yangi qiymat yuborsa (boshqa admin o'zgartirgan) — maydonni yangilaymiz
  if (initial !== lastSaved && state !== "saving") {
    setLastSaved(initial);
    setDraft(initial);
  }

  function commit() {
    const normalized = draft.replace(/\s/g, "").replace(",", ".");
    if (normalized === lastSaved.replace(",", ".")) return;
    setState("saving");
    start(async () => {
      const res = await quickUpdateProduct({ id, field, value: normalized === "" ? null : normalized });
      if (res.ok) {
        setLastSaved(draft);
        setState("saved");
        setTimeout(() => setState("idle"), 1500);
      } else {
        setState("idle");
        setDraft(lastSaved);
        toast.error(t.errors[res.error ?? "generic"]);
      }
    });
  }

  const shown = draft === "" ? "" : draft;
  return (
    <div className="relative">
      <Input
        inputMode="decimal"
        value={shown}
        placeholder={field === "price" ? "0" : "—"}
        onChange={(e) => setDraft(e.target.value.replace(/[^\d.,\s]/g, ""))}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === "Enter") e.currentTarget.blur();
          if (e.key === "Escape") {
            setDraft(lastSaved);
            requestAnimationFrame(() => e.currentTarget?.blur());
          }
        }}
        disabled={pending}
        aria-label={field}
        title={draft ? formatNumber(Number(draft.replace(",", ".")) || 0, 3) : undefined}
        className={cn("tabular h-9 pr-14 text-right", state === "saved" && "border-success ring-2 ring-success/30")}
      />
      <span className="pointer-events-none absolute top-1/2 right-2 flex -translate-y-1/2 items-center gap-1 text-xs text-muted-foreground">
        {state === "saving" ? <Loader2 className="size-3.5 animate-spin" /> : state === "saved" ? <Check className="size-3.5 text-success" /> : null}
        {suffix}
      </span>
    </div>
  );
}
