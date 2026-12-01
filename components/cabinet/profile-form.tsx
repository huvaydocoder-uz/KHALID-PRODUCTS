"use client";

import { useActionState, useEffect } from "react";
import { toast } from "sonner";
import { updateProfile, type AuthFormState } from "@/actions/users";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { Button } from "@/components/ui/button";
import { FormField, FormAlert } from "@/components/auth/form-field";

type Props = {
  initial: { name: string; phone: string; email: string };
  t: Pick<Dictionary, "auth" | "cabinet" | "errors">;
};

export function ProfileForm({ initial, t }: Props) {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(updateProfile, {});
  const err = (k?: keyof Dictionary["errors"]) => (k ? t.errors[k] : undefined);

  useEffect(() => {
    if (state.ok) toast.success(t.cabinet.profileSaved);
  }, [state, t.cabinet.profileSaved]);

  return (
    <form action={action} className="grid gap-3" noValidate>
      {state.error && <FormAlert>{t.errors[state.error]}</FormAlert>}
      <FormField name="email" label={t.auth.email} value={initial.email} readOnly disabled />
      <FormField
        name="name"
        label={t.auth.name}
        autoComplete="name"
        defaultValue={state.values?.name ?? initial.name}
        error={err(state.fieldErrors?.name)}
        required
      />
      <FormField
        name="phone"
        type="tel"
        inputMode="tel"
        label={t.auth.phone}
        autoComplete="tel"
        placeholder="+998 90 123 45 67"
        defaultValue={state.values?.phone ?? initial.phone}
        error={err(state.fieldErrors?.phone)}
      />
      <Button type="submit" variant="outline" size="lg" className="h-10 w-fit" disabled={pending}>
        {pending ? "…" : t.cabinet.profileSave}
      </Button>
    </form>
  );
}
