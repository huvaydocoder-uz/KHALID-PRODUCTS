import { cn } from "@/lib/utils";
import type { CalcStatus } from "@/lib/data/calculations";

const STYLES: Record<CalcStatus, string> = {
  DRAFT: "bg-secondary text-secondary-foreground",
  SENT: "bg-primary/10 text-foreground ring-1 ring-primary/30",
  CONFIRMED: "bg-success/15 text-success ring-1 ring-success/30",
  CANCELLED: "bg-destructive/10 text-destructive line-through decoration-1",
};

export function StatusBadge({ status, label }: { status: CalcStatus; label: string }) {
  return (
    <span className={cn("inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap", STYLES[status])}>
      {label}
    </span>
  );
}
