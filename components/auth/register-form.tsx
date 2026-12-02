"use client";

import Link from "next/link";
import { useActionState } from "react";
import { CheckCircle2 } from "lucide-react";
import { registerUser, type AuthFormState } from "@/actions/users";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { Button, buttonVariants } from "@/components/ui/button";
import { FormField, FormAlert } from "@/components/auth/form-field";

export function RegisterForm({ t }: { t: Pick<Dictionary, "auth" | "errors"> }) {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(registerUser, {});
  const fe = state.fieldErrors ?? {};
  const err = (k?: keyof Dictionary["errors"]) => (k ? t.errors[k] : undefined);

  // Muvaffaqiyat: hisob yaratildi, lekin admin tasdiqlashini kutadi
  if (state.ok) {
    return (
      <div role="status" className="grid justify-items-center gap-3 rounded-xl border border-success/40 bg-success/10 p-6 text-center">
        <CheckCircle2 className="size-10 text-success" />
        <h2 className="text-lg font-semibold">{t.auth.pendingTitle}</h2>
        <p className="text-sm text-muted-foreground">{t.auth.pendingText}</p>
        <Link href="/login" className={buttonVariants({ variant: "outline", className: "mt-1" })}>
          {t.auth.toLogin}
        </Link>
      </div>
    );
  }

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
      <FormField name="password" type="password" toggleLabels={{ show: t.auth.showPassword, hide: t.auth.hidePassword }} label={t.auth.password} autoComplete="new-password" error={err(fe.password)} required />
      <FormField name="confirm" type="password" toggleLabels={{ show: t.auth.showPassword, hide: t.auth.hidePassword }} label={t.auth.confirmPassword} autoComplete="new-password" error={err(fe.confirm)} required />
      <Button type="submit" size="lg" className="h-11 text-base" disabled={pending}>
        {pending ? "…" : t.auth.registerButton}
      </Button>
    </form>
  );
}
