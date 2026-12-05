"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { toast } from "sonner";
import { createProduct, updateProduct } from "@/actions/products";
import type { FormResult } from "@/lib/action-utils";
import type { ProductFormData } from "@/lib/data/admin";
import type { Dictionary, ErrorKey } from "@/lib/i18n/dictionaries";
import { UNITS } from "@/lib/validations/admin";
import { convert, formatIn, type Currency } from "@/lib/currency";
import { Input } from "@/components/ui/input";
import { Button, buttonVariants } from "@/components/ui/button";
import { FormField, FormAlert } from "@/components/auth/form-field";
import { Label } from "@/components/ui/label";

type Props = {
  product?: ProductFormData;
  categories: { id: string; name: string }[];
  defaultCategoryId?: string;
  t: Pick<Dictionary, "admin" | "units" | "errors">;
  /** 1 USD = rate so'm (CBU). null — kurs yo'q. */
  rate: number | null;
};

const selectCls = "h-11 w-full rounded-lg border border-input bg-transparent px-3 text-base";

export function ProductForm({ product, categories, defaultCategoryId, t, rate }: Props) {
  const action = product ? updateProduct : createProduct;
  const [state, formAction, pending] = useActionState<FormResult, FormData>(action, {});
  const v = (k: string, fallback: string | number | null | undefined) => state.values?.[k] ?? (fallback === null || fallback === undefined ? "" : String(fallback));
  const err = (k: string) => {
    const key = state.fieldErrors?.[k] as ErrorKey | undefined;
    return key ? t.errors[key] : undefined;
  };

  useEffect(() => {
    if (state.ok) toast.success(t.admin.saved);
  }, [state, t.admin.saved]);

  return (
    <form action={formAction} className="grid gap-4" noValidate>
      {product && <input type="hidden" name="id" value={product.id} />}
      {state.error && <FormAlert>{t.errors[state.error]}</FormAlert>}

      <div className="grid gap-1.5">
        <Label htmlFor="f-categoryId">{t.admin.category}</Label>
        <select id="f-categoryId" name="categoryId" defaultValue={v("categoryId", product?.categoryId ?? defaultCategoryId)} className={selectCls} required>
          <option value="" disabled>
            —
          </option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        {err("categoryId") && <p className="text-sm text-destructive">{err("categoryId")}</p>}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField name="nameUz" label={t.admin.nameUz} defaultValue={v("nameUz", product?.nameUz)} error={err("nameUz")} placeholder="Profil truba" required />
        <FormField name="nameRu" label={t.admin.nameRu} defaultValue={v("nameRu", product?.nameRu)} error={err("nameRu")} placeholder="Труба профильная" required />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField name="size" label={t.admin.size} defaultValue={v("size", product?.size)} error={err("size")} placeholder="40×20×1.5" />
        <div className="grid gap-1.5">
          <Label htmlFor="f-unit">{t.admin.unit}</Label>
          <select id="f-unit" name="unit" defaultValue={v("unit", product?.unit ?? "METR")} className={selectCls}>
            {UNITS.map((u) => (
              <option key={u} value={u}>
                {t.units[u]} ({u})
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <PriceWithCurrency
          defaultPrice={v("price", product?.price || "")}
          defaultCurrency={(state.values?.priceCurrency ?? product?.priceCurrency ?? "UZS") as Currency}
          rate={rate}
          error={err("price")}
          t={t}
        />
        <div className="grid gap-1.5">
          <FormField name="stock" inputMode="decimal" label={t.admin.stock} defaultValue={v("stock", product?.stock)} error={err("stock")} />
          <p className="text-xs text-muted-foreground">{t.admin.stockHint}</p>
        </div>
        <FormField name="sortOrder" inputMode="numeric" label={t.admin.sortOrder} defaultValue={v("sortOrder", product?.sortOrder ?? 0)} error={err("sortOrder")} />
      </div>

      <FormField name="note" label={t.admin.note} defaultValue={v("note", product?.note)} error={err("note")} placeholder="Samet, 1,5 pachka…" />

      <label className="flex items-center gap-2 text-sm font-medium">
        <input
          type="checkbox"
          name="isAvailable"
          defaultChecked={state.values ? state.values.isAvailable === "on" : (product?.isAvailable ?? true)}
          className="size-4"
        />
        {t.admin.available}
      </label>

      <div className="flex flex-wrap gap-2">
        <Button type="submit" size="lg" className="metal-button h-11 px-6" disabled={pending}>
          {pending ? "…" : product ? t.admin.save : t.admin.create}
        </Button>
        <Link href="/admin/products" className={buttonVariants({ variant: "outline", size: "lg", className: "h-11" })}>
          {t.admin.cancel}
        </Link>
      </div>
    </form>
  );
}

/** Narx + valyuta (so'm / $) + boshqa valyutadagi ekvivalenti (MB kursi bo'yicha). */
function PriceWithCurrency({
  defaultPrice,
  defaultCurrency,
  rate,
  error,
  t,
}: {
  defaultPrice: string;
  defaultCurrency: Currency;
  rate: number | null;
  error?: string;
  t: Pick<Dictionary, "admin">;
}) {
  const [price, setPrice] = useState(defaultPrice);
  const [currency, setCurrency] = useState<Currency>(defaultCurrency);
  const amount = Number(price.replace(/\s/g, "").replace(",", "."));
  const other: Currency = currency === "USD" ? "UZS" : "USD";
  const converted = amount > 0 ? convert(amount, currency, other, rate) : null;

  return (
    <div className="grid content-start gap-1.5">
      <Label htmlFor="f-price">{t.admin.price.replace(/\s*\(.*\)$/, "")}</Label>
      <div className="flex">
        <Input
          id="f-price"
          name="price"
          inputMode="decimal"
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          placeholder="0"
          aria-invalid={error ? true : undefined}
          className="h-11 rounded-r-none text-base"
        />
        <select
          name="priceCurrency"
          value={currency}
          onChange={(e) => setCurrency(e.target.value as Currency)}
          aria-label={t.admin.currency}
          className="h-11 rounded-r-lg border border-l-0 border-input bg-muted px-2 text-sm font-semibold"
        >
          <option value="UZS">{"so'm"}</option>
          <option value="USD">$</option>
        </select>
      </div>
      {error && <p className="text-sm text-destructive">{error}</p>}
      <p className="text-xs text-muted-foreground">
        {converted !== null ? <>≈ <b>{formatIn(converted, other, "so'm")}</b> · </> : null}
        {currency === "USD" && !rate ? t.admin.rateMissing : t.admin.currencyHint}
      </p>
    </div>
  );
}
