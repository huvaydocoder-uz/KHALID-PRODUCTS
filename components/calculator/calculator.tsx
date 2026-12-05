"use client";

import { Fragment, useDeferredValue, useMemo, useState } from "react";
import { Calculator as CalcIcon, RotateCcw, Search, Trash2, X } from "lucide-react";
import type { Catalog, CatalogProduct } from "@/lib/catalog";
import { formatNumber, normalizeSearch, parseQty } from "@/lib/calc";
import { formatIn, type Currency, type RateInfo } from "@/lib/currency";
import { priceLine, sumLines, type PricedLine, type PriceOverride } from "@/lib/pricing";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { RateBadge } from "@/components/shared/rate-badge";
import { SummaryDialog, type SummaryLine } from "@/components/calculator/summary-dialog";
import { useDisplayCurrency, useDraft, useOverrides, type OverrideDraft } from "@/components/calculator/draft-store";
import type { BothCalcLabels, CalcLabels } from "@/lib/i18n/calc-labels";

type Props = {
  catalog: Catalog;
  locale: "uz" | "ru";
  labels: BothCalcLabels;
  /** Kirgan foydalanuvchi — hisob-kitobni saqlay oladi */
  canSave: boolean;
  /** Narxni joyida o'zgartirish huquqi (server tekshirgan). Saqlashda server yana tekshiradi. */
  canEditPrices: boolean;
  /** Markaziy bank kursi (1 USD = rate so'm) */
  rate: RateInfo;
};

type Filter = "all" | "selected" | string; // string = categoryId

export function Calculator({ catalog, locale, labels, canSave, canEditPrices, rate }: Props) {
  const t = labels[locale];
  const [qty, setQty] = useDraft();
  const [overridesRaw, setOverrides] = useOverrides();
  const [display, setDisplay] = useDisplayCurrency();
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const deferredQuery = useDeferredValue(query);
  const r = rate?.rate ?? null;
  // Ruxsati yo'q foydalanuvchida saqlangan "eski" o'zgartirishlar ham e'tiborsiz qoldiriladi
  const overrideDrafts = useMemo<Record<string, OverrideDraft>>(() => (canEditPrices ? overridesRaw : {}), [canEditPrices, overridesRaw]);
  // Hisob uchun: matn → son ("12," hali to'liq yozilmagan bo'lsa ham to'g'ri o'qiladi)
  const overrides = useMemo(() => {
    const out: Record<string, PriceOverride> = {};
    for (const [id, d] of Object.entries(overrideDrafts)) {
      const amount = parseQty(d.raw.replace(/\s/g, ""));
      if (amount !== null) out[id] = { amount, currency: d.currency };
    }
    return out;
  }, [overrideDrafts]);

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
      lines.push({ product: p, qty: q, ...priceLine(p, q, r, overrides[p.id]) });
    }
    return lines;
  }, [catalog.products, qty, r, overrides]);

  const totals = sumLines(selected);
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
    const v = value.replace(/[^\d.,]/g, ""); // faqat raqam, nuqta, vergul
    setQty((prev) => {
      const next = { ...prev };
      if (v === "") delete next[id];
      else next[id] = v;
      return next;
    });
  }

  /** Narxni joyida o'zgartirish: bo'sh qiymat — asl narxga qaytadi */
  function setPrice(id: string, raw: string | null) {
    setOverrides((prev) => {
      const next = { ...prev };
      if (raw === null || raw.trim() === "") delete next[id];
      else next[id] = { raw, currency: display };
      return next;
    });
  }

  function clearAll() {
    if (selected.length && !window.confirm(t.calc.clearConfirm)) return;
    setQty(() => ({}));
    setOverrides(() => ({}));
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

  const other: Currency = display === "USD" ? "UZS" : "USD";
  const totalMain = display === "USD" ? totals.usd : totals.uzs;
  const totalOther = display === "USD" ? totals.uzs : totals.usd;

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

      {/* ── Qidiruv + valyuta */}
      <div className="flex gap-2">
        <div className="relative min-w-0 flex-1">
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
        <CurrencyToggle value={display} onChange={setDisplay} label={t.calc.currencyToggle} somLabel={t.currency} />
      </div>
      <div className="-mt-1 flex flex-wrap items-center gap-2">
        <RateBadge rate={rate} labels={{ line: t.calc.rateLine, saved: t.calc.rateSavedNote, missing: t.calc.rateMissing }} />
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
                <th className={cn("hidden text-right sm:table-cell", canEditPrices && "w-40")}>
                  {t.calc.colPrice}, {display === "USD" ? "$" : t.currency}
                </th>
                <th className="w-32 text-center sm:w-36">
                  {t.calc.colQty}
                  <span className="sm:hidden"> / {t.calc.colSum}</span>
                </th>
                <th className="hidden w-36 text-right sm:table-cell">
                  {t.calc.colSum}, {display === "USD" ? "$" : t.currency}
                </th>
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
                      priced={priceLine(p, parseQty(qty[p.id]) ?? 0, r, overrides[p.id])}
                      override={overrideDrafts[p.id]}
                      onPrice={(raw) => setPrice(p.id, raw)}
                      canEditPrices={canEditPrices}
                      display={display}
                      t={t}
                    />
                  ))}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ── Pastki panel: jami (ikkala valyutada) va asosiy tugma */}
      <div className="metal-surface metal-edge-top fixed inset-x-0 bottom-0 z-30 shadow-[0_-4px_16px_rgb(0_0_0/0.12)]">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-3 px-4 py-3">
          <div className="min-w-0">
            <div className="text-xs text-muted-foreground">
              {t.calc.total} · {selected.length} {t.calc.itemsSelected}
            </div>
            <div className="tabular text-xl font-bold sm:text-2xl">{formatIn(totalMain, display, t.currency)}</div>
            {r && totalOther > 0 && <div className="tabular text-xs text-muted-foreground">≈ {formatIn(totalOther, other, t.currency)}</div>}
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
        totals={totals}
        display={display}
        rate={rate}
        locale={locale}
        labels={labels}
        canSave={canSave}
        overrides={overrides}
      />
    </div>
  );
}

function ProductRow({
  p,
  name,
  value,
  onChange,
  priced,
  override,
  onPrice,
  canEditPrices,
  display,
  t,
}: {
  p: CatalogProduct;
  name: string;
  value: string;
  onChange: (v: string) => void;
  priced: PricedLine;
  override?: OverrideDraft;
  onPrice: (raw: string | null) => void;
  canEditPrices: boolean;
  display: Currency;
  t: CalcLabels;
}) {
  const q = parseQty(value);
  const unit = t.units[p.unit];
  const overStock = q !== null && p.stock !== null && q > p.stock;
  const disabled = !p.isAvailable;
  const other: Currency = display === "USD" ? "UZS" : "USD";
  const pick = (uzs: number | null, usd: number | null, c: Currency) => (c === "USD" ? usd : uzs);

  const unitMain = pick(priced.unitUzs, priced.unitUsd, display);
  const unitOther = pick(priced.unitUzs, priced.unitUsd, other);
  const sumMain = q !== null ? pick(priced.sumUzs, priced.sumUsd, display) : null;
  const baseMain = pick(priced.baseUzs, priced.baseUsd, display);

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

  // Faqat ko'rish (ruxsati yo'qlar)
  const priceView = priced.noPrice ? (
    <span className="text-xs text-muted-foreground italic">{t.calc.noPrice}</span>
  ) : (
    <span className="tabular">
      {unitMain !== null ? formatIn(unitMain, display, t.currency) : formatIn(unitOther ?? 0, other, t.currency)}{" "}
      <span className="text-xs text-muted-foreground">/{unit}</span>
      {unitMain !== null && unitOther !== null && (
        <span className="block text-[0.7rem] text-muted-foreground">≈ {formatIn(unitOther, other, t.currency)}</span>
      )}
    </span>
  );

  // Tahrirlanadigan narx (ruxsati borlar): qiymat — o'zgartirilgan narx, placeholder — asl narx
  // Shu valyutada kiritilgan bo'lsa — aynan yozilgani; boshqa valyutada kiritilgan bo'lsa — ekvivalenti
  const overrideValue = override
    ? override.currency === display
      ? override.raw
      : String(pick(priced.unitUzs, priced.unitUsd, display) ?? "")
    : "";
  const priceEdit = (
    <div className="grid gap-0.5">
      <div className="relative">
        <Input
          inputMode="decimal"
          autoComplete="off"
          value={overrideValue}
          onChange={(e) => onPrice(e.target.value.replace(/[^\d.,]/g, "") || null)}
          placeholder={baseMain !== null ? formatNumber(baseMain) : t.calc.noPrice}
          aria-label={`${t.calc.editPrice}: ${name} ${p.size ?? ""}`}
          title={priced.overridden && baseMain !== null ? `${t.calc.basePrice}: ${formatIn(baseMain, display, t.currency)}` : t.calc.editPrice}
          className={cn(
            "tabular h-9 pr-11 text-right",
            priced.overridden && "border-warning bg-warning/10 font-semibold ring-1 ring-warning/30"
          )}
        />
        <span className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-xs text-muted-foreground">
          {display === "USD" ? "$" : t.currency}
        </span>
      </div>
      <div className="flex items-center justify-end gap-1 text-[0.7rem] text-muted-foreground">
        <span>/{unit}</span>
        {unitOther !== null && <span className="tabular">· ≈ {formatIn(unitOther, other, t.currency)}</span>}
        {priced.overridden && (
          <button type="button" onClick={() => onPrice(null)} className="inline-flex items-center gap-0.5 text-warning hover:underline" title={t.calc.resetPrice}>
            <RotateCcw className="size-3" />
            <span className="sr-only">{t.calc.resetPrice}</span>
          </button>
        )}
      </div>
    </div>
  );

  return (
    <tr className={cn("border-t transition-colors", q !== null ? "bg-accent/60" : "hover:bg-muted/40", disabled && "opacity-50")}>
      <td className="px-3 py-2.5 align-middle">
        <div className="font-medium">
          {name} {p.size && <span className="font-bold whitespace-nowrap">{p.size}</span>}
        </div>
        <div className="mt-0.5 text-xs md:hidden">{stockInfo}</div>
        {/* Telefonda narx nom ostida */}
        <div className="mt-1 text-xs sm:hidden">{canEditPrices ? priceEdit : priceView}</div>
      </td>
      <td className="hidden px-3 py-2.5 text-sm md:table-cell">{stockInfo}</td>
      <td className="hidden px-2 py-2 text-right whitespace-nowrap sm:table-cell">{canEditPrices ? priceEdit : priceView}</td>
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
        {sumMain !== null && <div className="tabular mt-1 text-right text-sm font-semibold sm:hidden">{formatIn(sumMain, display, t.currency)}</div>}
      </td>
      <td className="tabular hidden px-3 py-2.5 text-right font-semibold whitespace-nowrap sm:table-cell">
        {sumMain !== null ? (
          <>
            {formatNumber(sumMain)}
            {priced.overridden && <span className="text-warning" title={t.calc.priceOverridden}> *</span>}
          </>
        ) : q !== null ? (
          <span className="text-xs font-normal text-muted-foreground">—</span>
        ) : (
          ""
        )}
      </td>
    </tr>
  );
}

function CurrencyToggle({
  value,
  onChange,
  label,
  somLabel,
}: {
  value: Currency;
  onChange: (fn: (prev: Currency) => Currency) => void;
  label: string;
  somLabel: string;
}) {
  return (
    <div className="flex h-12 shrink-0 rounded-lg border bg-card p-1" role="radiogroup" aria-label={label}>
      {(["UZS", "USD"] as const).map((c) => (
        <button
          key={c}
          type="button"
          role="radio"
          aria-checked={value === c}
          onClick={() => onChange(() => c)}
          className={cn("min-w-12 rounded-md px-3 text-sm font-bold transition-colors", value === c ? "metal-button" : "text-muted-foreground hover:text-foreground")}
        >
          {c === "USD" ? "$" : somLabel}
        </button>
      ))}
    </div>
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
