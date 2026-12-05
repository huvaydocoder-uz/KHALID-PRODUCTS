import { Landmark, TriangleAlert } from "lucide-react";
import { formatNumber } from "@/lib/calc";
import { formatRateDate, type RateInfo } from "@/lib/currency";
import { cn } from "@/lib/utils";

type Props = {
  rate: RateInfo;
  labels: { line: string; saved: string; missing: string };
  className?: string;
};

/** "Markaziy bank kursi: 1 $ = 12 084,47 so'm (05.12.2026)" — kalkulyator va admin panel uchun. */
export function RateBadge({ rate, labels, className }: Props) {
  if (!rate) {
    return (
      <span className={cn("inline-flex items-center gap-1.5 rounded-full border border-warning/40 bg-warning/10 px-3 py-1 text-xs", className)}>
        <TriangleAlert className="size-3.5 text-warning" />
        {labels.missing}
      </span>
    );
  }
  const text = labels.line.replace("{rate}", formatNumber(rate.rate)).replace("{date}", formatRateDate(rate.date));
  return (
    <span
      className={cn(
        "metal-surface inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium",
        rate.source === "saved" && "border-warning/40",
        className
      )}
      title={rate.source === "saved" ? labels.saved : "cbu.uz"}
    >
      <Landmark className="size-3.5 text-muted-foreground" />
      <span className="tabular">{text}</span>
      {rate.source === "saved" && <TriangleAlert className="size-3.5 text-warning" aria-label={labels.saved} />}
    </span>
  );
}
