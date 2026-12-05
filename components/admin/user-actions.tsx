"use client";

import { useTransition } from "react";
import { toast } from "sonner";
import { Ban, BadgeDollarSign, Check, ShieldCheck, ShieldOff, Trash2, UserCheck, X } from "lucide-react";
import { deleteUser, rejectPendingUser, setUserActive, setUserPricePermission, setUserRole } from "@/actions/users";
import type { Dictionary } from "@/lib/i18n/dictionaries";
import { Button } from "@/components/ui/button";
import { SetPasswordDialog } from "@/components/admin/set-password-dialog";

type Props = {
  user: {
    id: string;
    name: string | null;
    email: string;
    role: "USER" | "ADMIN";
    isActive: boolean;
    status: "active" | "blocked" | "pending";
    calculations: number;
    canEditPrices: boolean;
  };
  isSelf: boolean;
  t: Pick<Dictionary, "admin" | "errors">;
};

export function UserActions({ user, isSelf, t }: Props) {
  const [pending, start] = useTransition();
  if (isSelf) return <span className="text-xs text-muted-foreground">({t.admin.you})</span>;

  const run = (fn: () => Promise<{ ok?: boolean; error?: keyof Dictionary["errors"] }>, success: string) =>
    start(async () => {
      const res = await fn();
      if (res.ok) toast.success(success);
      else toast.error(t.errors[res.error ?? "generic"]);
    });

  // Tasdiqlash kutayotgan ariza: faqat "Tasdiqlash" yoki "Rad etish"
  if (user.status === "pending") {
    return (
      <div className="flex flex-wrap justify-end gap-1">
        <Button
          size="sm"
          className="metal-button"
          disabled={pending}
          onClick={() => run(() => setUserActive({ id: user.id, isActive: true }), t.admin.approved)}
        >
          <Check />
          {t.admin.approve}
        </Button>
        {user.calculations === 0 && (
          <Button
            variant="destructive"
            size="sm"
            disabled={pending}
            onClick={() => {
              if (window.confirm(t.admin.rejectConfirm)) run(() => rejectPendingUser({ id: user.id }), t.admin.rejected);
            }}
          >
            <X />
            {t.admin.reject}
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-wrap justify-end gap-1">
      <SetPasswordDialog user={user} t={t} />
      {/* Admin'da narx huquqi doim bor — tugma faqat oddiy foydalanuvchilarga */}
      {user.role === "USER" && (
        <Button
          variant={user.canEditPrices ? "secondary" : "outline"}
          size="sm"
          disabled={pending}
          title={t.admin.pricePermissionHint}
          onClick={() =>
            run(() => setUserPricePermission({ id: user.id, allow: !user.canEditPrices }), t.admin.saved)
          }
        >
          <BadgeDollarSign />
          {user.canEditPrices ? t.admin.revokePriceEdit : t.admin.grantPriceEdit}
        </Button>
      )}
      <Button
        variant="outline"
        size="sm"
        disabled={pending}
        onClick={() => {
          if (window.confirm(t.admin.roleConfirm))
            run(() => setUserRole({ id: user.id, role: user.role === "ADMIN" ? "USER" : "ADMIN" }), t.admin.saved);
        }}
      >
        {user.role === "ADMIN" ? <ShieldOff /> : <ShieldCheck />}
        {user.role === "ADMIN" ? t.admin.makeUser : t.admin.makeAdmin}
      </Button>
      <Button
        variant={user.isActive ? "destructive" : "outline"}
        size="sm"
        disabled={pending}
        onClick={() => {
          if (user.isActive && !window.confirm(t.admin.blockConfirm)) return;
          run(() => setUserActive({ id: user.id, isActive: !user.isActive }), t.admin.saved);
        }}
      >
        {user.isActive ? <Ban /> : <UserCheck />}
        {user.isActive ? t.admin.block : t.admin.unblock}
      </Button>
      <Button
        variant="ghost"
        size="sm"
        className="text-destructive hover:bg-destructive/10"
        disabled={pending}
        title={t.admin.deleteUser}
        onClick={() => {
          // Ikki bosqichli ogohlantirish: kim o'chadi va uning nechta hisob-kitobi yo'qoladi
          const lines = [
            t.admin.deleteUserConfirm.replace("{name}", user.name ? `${user.name} (${user.email})` : user.email),
            user.calculations > 0 ? t.admin.deleteUserCalcs.replace("{n}", String(user.calculations)) : "",
            t.admin.deleteUserHint,
          ].filter(Boolean);
          if (window.confirm(lines.join("\n\n"))) run(() => deleteUser({ id: user.id }), t.admin.userDeleted);
        }}
      >
        <Trash2 />
        {t.admin.deleteUser}
      </Button>
    </div>
  );
}
