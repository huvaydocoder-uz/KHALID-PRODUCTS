"use client";

import { useActionState } from "react";
import { loginWithCredentials, type AuthFormState } from "@/actions/users";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { Button } from "@/components/ui/button";
import { FormField, FormAlert } from "@/components/auth/form-field";

type Props = {
  t: Pick<Dictionary, "auth" | "errors">;
  callbackUrl: string;
};

export function LoginForm({ t, callbackUrl }: Props) {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(loginWithCredentials, {});
  const err = (k?: keyof Dictionary["errors"]) => (k ? t.errors[k] : undefined);

  return (
    <form action={action} className="grid gap-4" noValidate>
      <input type="hidden" name="callbackUrl" value={callbackUrl} />
      {state.error && <FormAlert>{t.errors[state.error]}</FormAlert>}
      <FormField
        name="email"
        type="email"
        label={t.auth.email}
        autoComplete="email"
        inputMode="email"
        defaultValue={state.values?.email}
        error={err(state.fieldErrors?.email)}
        required
      />
      <FormField
        name="password"
        type="password"
        toggleLabels={{ show: t.auth.showPassword, hide: t.auth.hidePassword }}
        label={t.auth.password}
        autoComplete="current-password"
        error={err(state.fieldErrors?.password)}
        required
      />
      <Button type="submit" size="lg" className="h-11 text-base" disabled={pending}>
        {pending ? "…" : t.auth.loginButton}
      </Button>
    </form>
  );
}
