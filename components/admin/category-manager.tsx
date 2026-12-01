"use client";

import Link from "next/link";
import { useActionState, useEffect, useState, useTransition } from "react";
import { toast } from "sonner";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { createCategory, deleteCategory, updateCategory } from "@/actions/categories";
import type { FormResult } from "@/lib/action-utils";
import type { AdminCategory } from "@/lib/data/admin";
import type { Dictionary, ErrorKey } from "@/lib/i18n/dictionaries";
import { slugify } from "@/lib/validations/admin";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FormAlert } from "@/components/auth/form-field";

type T = Pick<Dictionary, "admin" | "errors">;

export function CategoryManager({ categories, locale, t }: { categories: AdminCategory[]; locale: "uz" | "ru"; t: T }) {
  const [editing, setEditing] = useState<string | null>(null);
  const nextOrder = (categories.at(-1)?.sortOrder ?? 0) + 10;

  return (
    <div className="grid gap-4">
      <section className="rounded-xl border bg-card p-4 shadow-sm">
        <h3 className="mb-3 font-semibold">+ {t.admin.newCategory}</h3>
        <CategoryForm key={`new-${categories.length}`} t={t} defaults={{ sortOrder: nextOrder, isActive: true }} />
      </section>

      {categories.length === 0 ? (
        <p className="rounded-xl border border-dashed bg-card p-10 text-center text-muted-foreground">{t.admin.noCategories}</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
          <table className="w-full min-w-[40rem] text-sm">
            <thead className="metal-surface text-xs text-muted-foreground uppercase">
              <tr className="[&>th]:px-3 [&>th]:py-2.5 [&>th]:text-left [&>th]:font-semibold">
                <th className="w-16">{t.admin.sortOrder}</th>
                <th>{t.admin.categories}</th>
                <th>Slug</th>
                <th className="text-right!">{t.admin.colProducts}</th>
                <th>{t.admin.colStatus}</th>
                <th className="text-right!">{t.admin.colActions}</th>
              </tr>
            </thead>
            <tbody>
              {categories.map((c) =>
                editing === c.id ? (
                  <tr key={c.id} className="border-t bg-accent/40">
                    <td colSpan={6} className="p-3">
                      <CategoryForm t={t} category={c} onDone={() => setEditing(null)} />
                    </td>
                  </tr>
                ) : (
                  <CategoryRow key={c.id} c={c} locale={locale} t={t} onEdit={() => setEditing(c.id)} />
                )
              )}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function CategoryRow({ c, locale, t, onEdit }: { c: AdminCategory; locale: "uz" | "ru"; t: T; onEdit: () => void }) {
  const [pending, start] = useTransition();
  function remove() {
    if (!window.confirm(`${t.admin.deleteCategoryConfirm}\n\n${c.nameUz}`)) return;
    start(async () => {
      const res = await deleteCategory({ id: c.id });
      if (res.ok) toast.success(t.admin.deleted);
      else toast.error(t.errors[res.error ?? "generic"]);
    });
  }
  return (
    <tr className={cn("border-t [&>td]:px-3 [&>td]:py-2", pending && "opacity-50")}>
      <td className="tabular text-muted-foreground">{c.sortOrder}</td>
      <td>
        <div className="font-medium">{locale === "ru" ? c.nameRu : c.nameUz}</div>
        <div className="text-xs text-muted-foreground">{locale === "ru" ? c.nameUz : c.nameRu}</div>
      </td>
      <td className="font-mono text-xs">{c.slug}</td>
      <td className="tabular text-right">
        <Link href={`/admin/products?category=${c.id}`} className="underline-offset-4 hover:underline">
          {c.productsCount}
        </Link>
      </td>
      <td>
        <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", c.isActive ? "bg-success/15 text-success" : "bg-muted text-muted-foreground")}>
          {c.isActive ? t.admin.active.split(" ")[0] : t.admin.hidden}
        </span>
      </td>
      <td>
        <div className="flex justify-end gap-1">
          <Link
            href={`/admin/products/new?category=${c.id}`}
            className={buttonVariants({ variant: "ghost", size: "icon" })}
            title={t.admin.newProduct}
            aria-label={t.admin.newProduct}
          >
            <Plus />
          </Link>
          <Button variant="ghost" size="icon" onClick={onEdit} aria-label={t.admin.edit} title={t.admin.edit}>
            <Pencil />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={remove}
            disabled={pending}
            className="text-destructive"
            aria-label={t.admin.delete}
            title={c.productsCount ? t.errors.categoryHasProducts : t.admin.delete}
          >
            <Trash2 />
          </Button>
        </div>
      </td>
    </tr>
  );
}

function CategoryForm({
  t,
  category,
  defaults,
  onDone,
}: {
  t: T;
  category?: AdminCategory;
  defaults?: { sortOrder: number; isActive: boolean };
  onDone?: () => void;
}) {
  const [state, action, pending] = useActionState<FormResult, FormData>(category ? updateCategory : createCategory, {});
  const [nameUz, setNameUz] = useState(state.values?.nameUz ?? category?.nameUz ?? "");
  const [slug, setSlug] = useState(state.values?.slug ?? category?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(category));
  const err = (k: string) => {
    const key = state.fieldErrors?.[k] as ErrorKey | undefined;
    return key ? <p className="text-xs text-destructive">{t.errors[key]}</p> : null;
  };

  useEffect(() => {
    if (state.ok) {
      toast.success(category ? t.admin.saved : t.admin.created);
      onDone?.();
    }
  }, [state, category, onDone, t.admin.saved, t.admin.created]);

  return (
    <form action={action} className="grid gap-3" noValidate>
      {category && <input type="hidden" name="id" value={category.id} />}
      {state.error && <FormAlert>{t.errors[state.error]}</FormAlert>}
      <div className="grid gap-3 md:grid-cols-[1fr_1fr_1fr_6rem]">
        <div className="grid gap-1">
          <label className="text-xs font-medium" htmlFor={`c-uz-${category?.id ?? "new"}`}>{t.admin.nameUz}</label>
          <Input
            id={`c-uz-${category?.id ?? "new"}`}
            name="nameUz"
            value={nameUz}
            onChange={(e) => {
              setNameUz(e.target.value);
              if (!slugTouched) setSlug(slugify(e.target.value)); // slug avtomatik
            }}
            placeholder="Shvellerlar"
            className="h-10"
          />
          {err("nameUz")}
        </div>
        <div className="grid gap-1">
          <label className="text-xs font-medium" htmlFor={`c-ru-${category?.id ?? "new"}`}>{t.admin.nameRu}</label>
          <Input id={`c-ru-${category?.id ?? "new"}`} name="nameRu" defaultValue={state.values?.nameRu ?? category?.nameRu} placeholder="Швеллеры" className="h-10" />
          {err("nameRu")}
        </div>
        <div className="grid gap-1">
          <label className="text-xs font-medium" htmlFor={`c-slug-${category?.id ?? "new"}`}>{t.admin.slug}</label>
          <Input
            id={`c-slug-${category?.id ?? "new"}`}
            name="slug"
            value={slug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value.toLowerCase());
            }}
            placeholder="shveller"
            className="h-10 font-mono"
          />
          {err("slug")}
        </div>
        <div className="grid gap-1">
          <label className="text-xs font-medium" htmlFor={`c-order-${category?.id ?? "new"}`}>{t.admin.sortOrder}</label>
          <Input
            id={`c-order-${category?.id ?? "new"}`}
            name="sortOrder"
            inputMode="numeric"
            defaultValue={state.values?.sortOrder ?? category?.sortOrder ?? defaults?.sortOrder}
            className="h-10"
          />
          {err("sortOrder")}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" name="isActive" defaultChecked={category?.isActive ?? defaults?.isActive ?? true} className="size-4" />
          {t.admin.active}
        </label>
        <div className="ml-auto flex gap-2">
          {onDone && (
            <Button type="button" variant="ghost" onClick={onDone}>
              {t.admin.cancel}
            </Button>
          )}
          <Button type="submit" className="metal-button h-10 px-5" disabled={pending}>
            {pending ? "…" : category ? t.admin.save : t.admin.create}
          </Button>
        </div>
      </div>
    </form>
  );
}
