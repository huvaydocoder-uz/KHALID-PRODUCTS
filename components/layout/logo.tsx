import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * KHALID logotipi: o'zaro bog'langan geometrik metall belgi + kumush yozuv.
 * Asl logotip fayli kelganda: public/brand/logo.svg qo'yib, shu komponentni <Image> ga almashtiring.
 */
export function Logo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <Link href="/" className={cn("flex items-center gap-2.5", className)} aria-label="Khalid Metall">
      <LogoMark className="size-9 shrink-0" />
      {!compact && (
        <span className="flex flex-col leading-none">
          <span className="metal-text text-xl font-black tracking-[0.22em]">KHALID</span>
          <span className="text-[0.6rem] font-semibold tracking-[0.45em] text-muted-foreground">METALL</span>
        </span>
      )}
    </Link>
  );
}

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="km-steel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f4f6f8" />
          <stop offset=".45" stopColor="#9aa2ac" />
          <stop offset=".55" stopColor="#dde1e6" />
          <stop offset="1" stopColor="#6d7580" />
        </linearGradient>
      </defs>
      <rect x="2" y="2" width="60" height="60" rx="12" className="fill-[#1b1e23] dark:fill-[#0f1114]" />
      <g fill="none" stroke="url(#km-steel)" strokeWidth="5" strokeLinejoin="miter">
        <path d="M18 14v36" />
        <path d="M46 14 25 32l21 18" />
        <path d="M32 14h14v14" opacity=".55" />
        <path d="M32 50h14V36" opacity=".55" />
      </g>
    </svg>
  );
}
