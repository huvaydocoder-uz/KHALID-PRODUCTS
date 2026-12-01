"use client";

import { useActionState } from "react";
import { registerUser, type AuthFormState } from "@/actions/users";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { Button } from "@/components/ui/button";
import { FormField, FormAlert } from "@/components/auth/form-field";

export function RegisterForm({ t }: { t: Pick<Dictionary, "auth" | "errors"> }) {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(registerUser, {});
  const fe = state.fieldErrors ?? {};
  const err = (k?: keyof Dictionary["errors"]) => (k ? t.errors[k] : undefined);

  return (
    <form action={action} className="grid gap-4" noValidate>
      {state.error && <FormAlert>{t.errors[state.error]}</FormAlert>}
      <FormField name="name" label={t.auth.name} autoComplete="name" defaultValue={state.values?.name} error={err(fe.name)} required />
      <FormField
        name="email"
        type="email"
        label={t.auth.email}
        autoComplete="email"
        inputMode="email"
        defaultValue={state.values?.email}
        error={err(fe.email)}
        required
      />
      <FormField
        name="phone"
        type="tel"
        label={t.auth.phone}
        autoComplete="tel"
        inputMode="tel"
        placeholder="+998 90 123 45 67"
        defaultValue={state.values?.phone}
        error={err(fe.phone)}
      />
      <FormField name="password" type="password" label={t.auth.password} autoComplete="new-password" error={err(fe.password)} required />
      <FormField name="confirm" type="password" label={t.auth.confirmPassword} autoComplete="new-password" error={err(fe.confirm)} required />
      <Button type="submit" size="lg" className="h-11 text-base" disabled={pending}>
        {pending ? "…" : t.auth.registerButton}
      </Button>
    </form>
  );
}
