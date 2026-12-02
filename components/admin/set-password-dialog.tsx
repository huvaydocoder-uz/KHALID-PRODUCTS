"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Copy, Eye, EyeOff, KeyRound, Wand2 } from "lucide-react";
import { adminSetPassword } from "@/actions/users";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";

/** O'qish oson tasodifiy parol: chalkash belgilar (0/O, 1/l/I) yo'q, 12 belgi. */
function generatePassword(): string {
  const alphabet = "ABCDEFGHJKMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789";
  const bytes = new Uint32Array(12);
  crypto.getRandomValues(bytes);
  const raw = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
  return `${raw.slice(0, 4)}-${raw.slice(4, 8)}-${raw.slice(8)}`;
}

type Props = {
  user: { id: string; name: string | null; email: string };
  t: Pick<Dictionary, "admin" | "errors">;
};

export function SetPasswordDialog({ user, t }: Props) {
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState("");
  const [visible, setVisible] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [pending, start] = useTransition();

  function reset(nextOpen: boolean) {
    setOpen(nextOpen);
    if (!nextOpen) {
      setPassword("");
      setVisible(false);
      setError(null);
      setDone(false);
    }
  }

  function save() {
    setError(null);
    start(async () => {
      const res = await adminSetPassword({ id: user.id, password });
      if (res.ok) {
        setDone(true);
        setVisible(true); // admin nusxalab, foydalanuvchiga aytishi uchun
        toast.success(t.admin.passwordSet);
      } else {
        setError(t.errors[res.error ?? "generic"]);
      }
    });
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(password);
      toast.success(t.admin.copied);
    } catch {
      /* clipboard ruxsati yo'q — admin qo'lda nusxalaydi */
    }
  }

  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)} title={t.admin.setPasswordTitle}>
        <KeyRound />
        {t.admin.setPassword}
      </Button>
      <Dialog open={open} onOpenChange={reset}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>{t.admin.setPasswordTitle}</DialogTitle>
            <DialogDescription>
              {user.name ? `${user.name} · ` : ""}
              {user.email}
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-2">
            <Label htmlFor={`np-${user.id}`}>{t.admin.newPassword}</Label>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Input
                  id={`np-${user.id}`}
                  type={visible ? "text" : "password"}
                  autoComplete="new-password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setDone(false);
                  }}
                  readOnly={done}
                  className="tabular h-10 pr-10 font-mono"
                  aria-invalid={error ? true : undefined}
                />
                <button
                  type="button"
                  onClick={() => setVisible((v) => !v)}
                  className="absolute top-1/2 right-2 -translate-y-1/2 text-muted-foreground"
                  aria-label={t.admin.show}
                >
                  {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                </button>
              </div>
              {done ? (
                <Button type="button" variant="outline" className="h-10" onClick={copy}>
                  <Copy />
                  {t.admin.copy}
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  className="h-10"
                  onClick={() => {
                    setPassword(generatePassword());
                    setVisible(true);
                  }}
                >
                  <Wand2 />
                  {t.admin.generate}
                </Button>
              )}
            </div>
            {error && <p className="text-sm text-destructive">{error}</p>}
            <p className="text-xs text-muted-foreground">{t.admin.setPasswordHint}</p>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => reset(false)}>
              {done ? "OK" : t.admin.cancel}
            </Button>
            {!done && (
              <Button className="metal-button" onClick={save} disabled={pending || password.length < 8}>
                {pending ? "…" : t.admin.save}
              </Button>
            )}
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
