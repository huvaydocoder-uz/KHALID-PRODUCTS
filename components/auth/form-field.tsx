"use client";

import { useState, type ComponentProps, type ReactNode } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

type Props = ComponentProps<typeof Input> & {
  name: string;
  label: string;
  error?: string;
  /** Parol maydonlari uchun 👁 tugmasi matnlari (UZ/RU). Berilmasa — ikki tilda. */
  toggleLabels?: { show: string; hide: string };
};

export function FormField({ name, label, error, type, className, toggleLabels, ...input }: Props) {
  const id = `f-${name}`;
  const errId = `${id}-err`;
  const isPassword = type === "password";
  const [visible, setVisible] = useState(false);
  const labels = toggleLabels ?? { show: "Ko'rsatish / Показать", hide: "Yashirish / Скрыть" };

  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <Input
          id={id}
          name={name}
          type={isPassword && visible ? "text" : type}
          className={cn("h-11 text-base", isPassword && "pr-12", className)}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errId : undefined}
          {...input}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? labels.hide : labels.show}
            aria-pressed={visible}
            title={visible ? labels.hide : labels.show}
            // Katta bosish maydoni (44px) — telefonda barmoq bilan oson bosiladi
            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center rounded-r-lg text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring"
          >
            {visible ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
          </button>
        )}
      </div>
      {error && (
        <p id={errId} className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}

export function FormAlert({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
      {children}
    </div>
  );
}
