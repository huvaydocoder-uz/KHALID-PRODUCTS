import Link from "next/link";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";

type Props = {
  page: number;
  pages: number;
  basePath: string;
  params: Record<string, string | undefined>;
  labels: { prev: string; next: string; page: string };
};

/** Server komponent: URL'dagi ?page= bilan sahifalash (filtrlar saqlanadi). */
export function Pagination({ page, pages, basePath, params, labels }: Props) {
  if (pages <= 1) return null;
  const href = (p: number) => {
    const u = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v) u.set(k, v);
    if (p > 1) u.set("page", String(p));
    const s = u.toString();
    return `${basePath}${s ? `?${s}` : ""}`;
  };
  return (
    <nav className="flex items-center justify-center gap-2" aria-label="Pagination">
      <Link
        href={href(page - 1)}
        aria-disabled={page <= 1}
        className={cn(buttonVariants({ variant: "outline" }), page <= 1 && "pointer-events-none opacity-40")}
      >
        ← {labels.prev}
      </Link>
      <span className="tabular px-2 text-sm text-muted-foreground">
        {labels.page} {page} / {pages}
      </span>
      <Link
        href={href(page + 1)}
        aria-disabled={page >= pages}
        className={cn(buttonVariants({ variant: "outline" }), page >= pages && "pointer-events-none opacity-40")}
      >
        {labels.next} →
      </Link>
    </nav>
  );
}
