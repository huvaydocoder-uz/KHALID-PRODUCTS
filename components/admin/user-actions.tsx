"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Ban, ShieldCheck, ShieldOff, UserCheck } from "lucide-react";
import { setUserActive, setUserRole } from "@/actions/users";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { Button } from "@/components/ui/button";

type Props = {
  user: { id: string; role: "USER" | "ADMIN"; isActive: boolean };
  isSelf: boolean;
  t: Pick<Dictionary, "admin" | "errors">;
};

export function UserActions({ user, isSelf, t }: Props) {
  const [pending, start] = useTransition();
  if (isSelf) return <span className="text-xs text-muted-foreground">({t.admin.you})</span>;

  function toggleRole() {
    if (!window.confirm(t.admin.roleConfirm)) return;
    start(async () => {
      const res = await setUserRole({ id: user.id, role: user.role === "ADMIN" ? "USER" : "ADMIN" });
      if (res.ok) toast.success(t.admin.saved);
      else toast.error(t.errors[res.error ?? "generic"]);
    });
  }

  function toggleActive() {
    if (user.isActive && !window.confirm(t.admin.blockConfirm)) return;
    start(async () => {
      const res = await setUserActive({ id: user.id, isActive: !user.isActive });
      if (res.ok) toast.success(t.admin.saved);
      else toast.error(t.errors[res.error ?? "generic"]);
    });
  }

  return (
    <div className="flex flex-wrap justify-end gap-1">
      <Button variant="outline" size="sm" onClick={toggleRole} disabled={pending}>
        {user.role === "ADMIN" ? <ShieldOff /> : <ShieldCheck />}
        {user.role === "ADMIN" ? t.admin.makeUser : t.admin.makeAdmin}
      </Button>
      <Button variant={user.isActive ? "destructive" : "outline"} size="sm" onClick={toggleActive} disabled={pending}>
        {user.isActive ? <Ban /> : <UserCheck />}
        {user.isActive ? t.admin.block : t.admin.unblock}
      </Button>
    </div>
  );
}
