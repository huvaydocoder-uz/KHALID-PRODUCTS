"use client";

import { Fragment, useDeferredValue, useMemo, useState } from "react";
import { Calculator as CalcIcon, Search, Trash2, X } from "lucide-react";
import type { Catalog, CatalogProduct } from "@/lib/catalog";
import { formatMoney, formatNumber, lineTotal, normalizeSearch, parseQty, roundMoney } from "@/lib/calc";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { SummaryDialog, type SummaryLine } from "@/components/calculator/summary-dialog";
import { useDraft } from "@/components/calculator/draft-store";

import type { BothCalcLabels, CalcLabels } from "@/lib/i18n/calc-labels";

type Props = {
  catalog: Catalog;
  locale: "uz" | "ru";
  labels: BothCalcLabels;
  /** Kirgan foydalanuvchi — hisob-kitobni saqlay oladi */
  canSave: boolean;
};

type Filter = "all" | "selected" | string; // string = categoryId

export function Calculator({ catalog, locale, labels, canSave }: Props) {
  const t = labels[locale];
  const [qty, setQty] = useDraft();
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const deferredQuery = useDeferredValue(query);

  const name = (p: CatalogProduct) => (locale === "ru" ? p.nameRu : p.nameUz);
  const catName = useMemo(
    () => new Map(catalog.categories.map((c) => [c.id, locale === "ru" ? c.nameRu : c.nameUz])),
    [catalog.categories, locale]
  );

  // Qidiruv indeksi (ikkala tildagi nom + o'lcham + bo'lim)
  const index = useMemo(
    () =>
      new Map(
        catalog.products.map((p) => {
          const c = catalog.categories.find((x) => x.id === p.categoryId);
          return [p.id, normalizeSearch(`${p.nameUz} ${p.nameRu} ${p.size ?? ""} ${c?.nameUz ?? ""} ${c?.nameRu ?? ""} ${p.note ?? ""}`)];
        })
      ),
    [catalog]
  );

  const selected = useMemo(() => {
    const lines: SummaryLine[] = [];
    for (const p of catalog.products) {
      const q = parseQty(qty[p.id]);
      if (q === null) continue;
      lines.push({ product: p, qty: q, sum: p.price > 0 ? lineTotal(q, p.price) : 0 });
    }
    return lines;
  }, [catalog.products, qty]);

  const total = roundMoney(selected.reduce((s, l) => s + l.sum, 0));
  const selectedIds = new Set(selected.map((l) => l.product.id));

  // ~150–1000 qator uchun oddiy filtrlash yetarli tez
  const tokens = normalizeSearch(deferredQuery).split(" ").filter(Boolean);
  const visible = catalog.products.filter((p) => {
    if (filter === "selected" && !selectedIds.has(p.id)) return false;
    if (filter !== "all" && filter !== "selected" && p.categoryId !== filter) return false;
    if (tokens.length) {
      const hay = index.get(p.id) ?? "";
      return tokens.every((tk) => hay.includes(tk));
    }
    return true;
  });

  const counts = useMemo(() => {
    const m = new Map<string, number>();
    for (const p of catalog.products) m.set(p.categoryId, (m.get(p.categoryId) ?? 0) + 1);
    return m;
  }, [catalog.products]);

  function setOne(id: string, value: string) {
    // faqat raqam, nuqta, vergul
    const v = value.replace(/[^\d.,]/g, "");
    setQty((prev) => {
      const next = { ...prev };
      if (v === "") delete next[id];
      else next[id] = v;
      return next;
    });
  }

  function clearAll() {
    if (selected.length && !window.confirm(t.calc.clearConfirm)) return;
    setQty(() => ({}));
    setOpen(false);
  }

  if (catalog.products.length === 0) {
    return <EmptyState text={t.calc.emptyCatalog} />;
  }

  const chips: { id: Filter; label: string; count?: number }[] = [
    { id: "all", label: t.calc.all, count: catalog.products.length },
    ...catalog.categories
      .filter((c) => counts.get(c.id))
      .map((c) => ({ id: c.id, label: catName.get(c.id) ?? "", count: counts.get(c.id) })),
  ];

  // Ko'rinadigan mahsulotlarni bo'limlar bo'yicha guruhlaymiz
  const groups: { categoryId: string; items: CatalogProduct[] }[] = [];
  for (const p of visible) {
    const g = groups.at(-1);
    if (g && g.categoryId === p.categoryId) g.items.push(p);
    else groups.push({ categoryId: p.categoryId, items: [p] });
  }

  return (
    <div className="grid gap-4 pb-32">
      {/* ── Bo'limlar */}
      <div className="-mx-4 overflow-x-auto px-4 pb-1 [scrollbar-width:thin]">
        <div className="flex w-max gap-2" role="tablist">
          {chips.map((c) => (
            <Chip key={c.id} active={filter === c.id} onClick={() => setFilter(c.id)}>
              {c.label}
              <span className="text-xs opacity-60">{c.count}</span>
            </Chip>
          ))}
          <Chip active={filter === "selected"} onClick={() => setFilter("selected")} disabled={!selected.length}>
            {t.calc.selectedOnly}
            <span className="text-xs opacity-70">{selected.length}</span>
          </Chip>
        </div>
      </div>

      {/* ── Qidiruv */}
      <div className="relative">
        <Search className="pointer-events-none absolute top-1/2 left-3 size-5 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t.calc.search}
          className="h-12 bg-card pl-10 text-base"
          aria-label={t.calc.search}
        />
        {query && (
          <Button variant="ghost" size="icon" className="absolute top-1/2 right-2 -translate-y-1/2" onClick={() => setQuery("")} aria-label={t.calc.clear}>
            <X />
          </Button>
        )}
      </div>

      {/* ── Jadval */}
      {visible.length === 0 ? (
        <EmptyState text={filter === "selected" ? t.calc.emptySelected : t.calc.emptySearch} />
      ) : (
        <div className="overflow-clip rounded-xl border bg-card shadow-sm">
          <table className="w-full text-sm">
            <thead className="metal-surface sticky top-16 z-10 text-xs text-muted-foreground uppercase">
              <tr className="[&>th]:px-3 [&>th]:py-2.5 [&>th]:font-semibold">
                <th className="text-left">{t.calc.colProduct}</th>
                <th className="hidden text-left md:table-cell">{t.calc.colStock}</th>
                <th className="hidden text-right sm:table-cell">{t.calc.colPrice}</th>
                <th className="w-32 text-center sm:w-36">
                  {t.calc.colQty}
                  <span className="sm:hidden"> / {t.calc.colSum}</span>
                </th>
                <th className="hidden w-36 text-right sm:table-cell">{t.calc.colSum}</th>
              </tr>
            </thead>
            <tbody>
              {groups.map((g) => (
                <Fragment key={g.categoryId + g.items[0].id}>
                  {filter !== g.categoryId && (
                    <tr className="bg-muted/60">
                      <td colSpan={5} className="px-3 py-1.5 text-xs font-bold tracking-wide uppercase">
                        {catName.get(g.categoryId)}
                      </td>
                    </tr>
                  )}
                  {g.items.map((p) => (
                    <ProductRow
                      key={p.id}
                      p={p}
                      name={name(p)}
                      value={qty[p.id] ?? ""}
                      onChange={(v) => setOne(p.id, v)}
                      t={t}
                    />
                  ))}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── Pastki panel: jami va asosiy tugma */}
      <div className="metal-surface metal-edge-top fixed inset-x-0 bottom-0 z-30 shadow-[0_-4px_16px_rgb(0_0_0/0.12)]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3">
          <div className="min-w-0">
            <div className="text-xs text-muted-foreground">
              {t.calc.total} · {selected.length} {t.calc.itemsSelected}
            </div>
            <div className="tabular text-xl font-bold sm:text-2xl">{formatMoney(total, t.currency)}</div>
          </div>
          <div className="ml-auto flex w-full gap-2 sm:w-auto">
            <Button variant="outline" size="lg" className="h-11" onClick={clearAll} disabled={!selected.length} aria-label={t.calc.clear}>
              <Trash2 />
              <span className="hidden sm:inline">{t.calc.clear}</span>
            </Button>
            <Button
              size="lg"
              className="metal-button h-auto min-h-11 flex-1 px-4 py-2 text-sm leading-tight font-semibold whitespace-normal sm:flex-none sm:text-base"
              onClick={() => setOpen(true)}
              disabled={!selected.length}
            >
              <CalcIcon />
              {t.calc.calculate}
            </Button>
          </div>
        </div>
      </div>

      <SummaryDialog
        open={open}
        onOpenChange={setOpen}
        lines={selected}
        total={total}
        locale={locale}
        labels={labels}
        canSave={canSave}
      />
    </div>
  );
}

function ProductRow({
  p,
  name,
  value,
  onChange,
  t,
}: {
  p: CatalogProduct;
  name: string;
  value: string;
  onChange: (v: string) => void;
  t: CalcLabels;
}) {
  const q = parseQty(value);
  const sum = q !== null && p.price > 0 ? lineTotal(q, p.price) : null;
  const unit = t.units[p.unit];
  const overStock = q !== null && p.stock !== null && q > p.stock;
  const disabled = !p.isAvailable;

  const stockInfo = (
    <span className="flex flex-wrap items-center gap-1.5">
      {p.stock !== null && (
        <span className={cn("tabular", p.stock === 0 ? "text-destructive" : "text-muted-foreground")}>
          {p.stock === 0 ? t.calc.outOfStock : `${formatNumber(p.stock, 3)} ${unit}`}
        </span>
      )}
      {p.note && <span className="rounded bg-secondary px-1.5 py-0.5 text-xs text-secondary-foreground">{p.note}</span>}
      {disabled && <span className="text-xs text-destructive">{t.calc.unavailable}</span>}
    </span>
  );

  const price = p.price > 0 ? (
    <span className="tabular">
      {formatNumber(p.price)} <span className="text-xs text-muted-foreground">/{unit}</span>
    </span>
  ) : (
    <span className="text-xs text-muted-foreground italic">{t.calc.noPrice}</span>
  );

  return (
    <tr className={cn("border-t transition-colors", q !== null ? "bg-accent/60" : "hover:bg-muted/40", disabled && "opacity-50")}>
      <td className="px-3 py-2.5 align-middle">
        <div className="font-medium">
          {name} {p.size && <span className="font-bold whitespace-nowrap">{p.size}</span>}
        </div>
        <div className="mt-0.5 text-xs md:hidden">{stockInfo}</div>
        <div className="mt-0.5 text-xs sm:hidden">{price}</div>
      </td>
      <td className="hidden px-3 py-2.5 text-sm md:table-cell">{stockInfo}</td>
      <td className="hidden px-3 py-2.5 text-right whitespace-nowrap sm:table-cell">{price}</td>
      <td className="px-2 py-2">
        <div className="relative">
          <Input
            inputMode="decimal"
            enterKeyHint="next"
            autoComplete="off"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            disabled={disabled}
            placeholder="0"
            aria-label={`${t.calc.colQty}: ${name} ${p.size ?? ""}`}
            aria-invalid={overStock || undefined}
            className={cn("tabular h-10 pr-12 text-right text-base", q !== null && "border-primary/60 font-semibold")}
          />
          <span className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-xs text-muted-foreground">{unit}</span>
        </div>
        {/* Telefonda summa miqdor ostida */}
        {sum !== null && <div className="tabular mt-1 text-right text-sm font-semibold sm:hidden">{formatNumber(sum)}</div>}
      </td>
      <td className="tabular hidden px-3 py-2.5 text-right font-semibold whitespace-nowrap sm:table-cell">
        {sum !== null ? formatNumber(sum) : q !== null ? <span className="text-xs font-normal text-muted-foreground">—</span> : ""}
      </td>
    </tr>
  );
}

function Chip({
  active,
  children,
  ...props
}: React.ComponentProps<"button"> & { active: boolean }) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={active}
      className={cn(
        "inline-flex h-10 items-center gap-1.5 rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors disabled:opacity-40",
        active ? "metal-button" : "bg-card hover:bg-muted"
      )}
      {...props}
    >
      {children}
    </button>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-xl border border-dashed bg-card px-6 py-16 text-center text-muted-foreground">{text}</div>
  );
}
