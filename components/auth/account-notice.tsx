import { Clock, Ban } from "lucide-react";
import { cn } from "@/lib/utils";

/** Tasdiqlanmagan yoki bloklangan hisob haqida xabar (kirish sahifasida). */
export function AccountNotice({ status, text }: { status: "pending" | "blocked"; text: string }) {
  const Icon = status === "pending" ? Clock : Ban;
  return (
    <div
      role="status"
      className={cn(
        "flex gap-3 rounded-lg border px-3 py-2.5 text-sm",
        status === "pending" ? "border-warning/40 bg-warning/10" : "border-destructive/40 bg-destructive/10 text-destructive"
      )}
    >
      <Icon className={cn("mt-0.5 size-4 shrink-0", status === "pending" && "text-warning")} />
      <span>{text}</span>
    </div>
  );
}
