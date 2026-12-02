"use client";

import { useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";
import { changeOwnPassword, type AuthFormState } from "@/actions/users";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { Button } from "@/components/ui/button";
import { FormField, FormAlert } from "@/components/auth/form-field";

type Props = {
  hasPassword: boolean;
  t: Pick<Dictionary, "cabinet" | "errors" | "auth">;
};

export function ChangePasswordForm({ hasPassword, t }: Props) {
  const [state, action, pending] = useActionState<AuthFormState, FormData>(changeOwnPassword, {});
  const formRef = useRef<HTMLFormElement>(null);
  const fe = state.fieldErrors ?? {};
  const err = (k?: keyof Dictionary["errors"]) => (k ? t.errors[k] : undefined);

  useEffect(() => {
    if (state.ok) {
      toast.success(t.cabinet.passwordChanged);
      formRef.current?.reset();
    }
  }, [state, t.cabinet.passwordChanged]);

  return (
    <form ref={formRef} action={action} className="grid gap-3" noValidate>
      {state.error && <FormAlert>{t.errors[state.error]}</FormAlert>}
      {hasPassword ? (
        <FormField
          name="current"
          type="password"
          toggleLabels={{ show: t.auth.showPassword, hide: t.auth.hidePassword }}
          label={t.cabinet.currentPassword}
          autoComplete="current-password"
          error={err(fe.current)}
          required
        />
      ) : (
        <>
          <input type="hidden" name="current" value="" />
          <p className="text-xs text-muted-foreground">{t.cabinet.noPasswordYet}</p>
        </>
      )}
      <FormField name="password" type="password" toggleLabels={{ show: t.auth.showPassword, hide: t.auth.hidePassword }} label={t.cabinet.newPassword} autoComplete="new-password" error={err(fe.password)} required />
      <FormField
        name="confirm"
        type="password"
        toggleLabels={{ show: t.auth.showPassword, hide: t.auth.hidePassword }}
        label={t.cabinet.confirmNewPassword}
        autoComplete="new-password"
        error={err(fe.confirm)}
        required
      />
      <Button type="submit" variant="outline" size="lg" className="h-10 w-fit" disabled={pending}>
        {pending ? "…" : t.cabinet.changePassword}
      </Button>
    </form>
  );
}
