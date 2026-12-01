"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { updateCalculationInfo } from "@/actions/calculations";
import type { Dictionary, ErrorKey } from "@/lib/i18n/dictionaries";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Props = {
  id: string;
  initial: { customerName: string; customerPhone: string; note: string };
  t: Pick<Dictionary, "cabinet" | "calc" | "errors">;
};

export function CalculationInfoForm({ id, initial, t }: Props) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState<Partial<Record<string, ErrorKey>>>({});
  const [pending, startTransition] = useTransition();
  const dirty = JSON.stringify(values) !== JSON.stringify(initial);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await updateCalculationInfo({ id, ...values });
      if (res.ok) {
        setErrors({});
        toast.success(t.cabinet.saved);
      } else {
        setErrors(res.fieldErrors ?? {});
        toast.error(t.errors[res.error]);
      }
    });
  }

  const set = (k: keyof typeof values) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setValues((v) => ({ ...v, [k]: e.target.value }));

  return (
    <form onSubmit={submit} className="grid gap-3 sm:grid-cols-2" noValidate>
      <div className="grid gap-1.5">
        <Label htmlFor="ci-name">{t.calc.customer}</Label>
        <Input id="ci-name" value={values.customerName} onChange={set("customerName")} maxLength={120} className="h-10" />
        {errors.customerName && <p className="text-sm text-destructive">{t.errors[errors.customerName]}</p>}
      </div>
      <div className="grid gap-1.5">
        <Label htmlFor="ci-phone">{t.calc.phone}</Label>
        <Input id="ci-phone" type="tel" inputMode="tel" value={values.customerPhone} onChange={set("customerPhone")} maxLength={20} className="h-10" />
        {errors.customerPhone && <p className="text-sm text-destructive">{t.errors[errors.customerPhone]}</p>}
      </div>
      <div className="grid gap-1.5 sm:col-span-2">
        <Label htmlFor="ci-note">{t.cabinet.note}</Label>
        <textarea
          id="ci-note"
          value={values.note}
          onChange={set("note")}
          maxLength={1000}
          rows={3}
          className="rounded-lg border border-input bg-transparent px-3 py-2 text-base outline-none focus-visible:ring-3 focus-visible:ring-ring/50 md:text-sm"
        />
      </div>
      <div className="sm:col-span-2">
        <Button type="submit" variant="outline" className="h-10" disabled={pending || !dirty}>
          {pending ? "…" : t.cabinet.save}
        </Button>
      </div>
    </form>
  );
}
