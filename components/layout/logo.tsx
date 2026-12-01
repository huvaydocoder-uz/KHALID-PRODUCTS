import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import logo from "@/public/brand/logo.png";

/**
 * KHALID rasmiy logotipi: qora fonda kumush belgi + yozuv ("metall plastinka").
 * Fayl `npm run icons` bilan public/brand/logo-source.png dan yaratiladi.
 */
export function Logo({ className, size = "md" }: { className?: string; size?: "md" | "lg" }) {
  return (
    <Link
      href="/"
      aria-label="Khalid Metall — bosh sahifa"
      className={cn(
        "inline-flex shrink-0 overflow-hidden rounded-md shadow-sm ring-1 ring-black/10 transition-opacity hover:opacity-90 dark:ring-white/10",
        className
      )}
    >
      <Image
        src={logo}
        alt="KHALID"
        priority
        placeholder="empty"
        className={cn("w-auto", size === "lg" ? "h-11" : "h-9")}
        sizes={size === "lg" ? "186px" : "152px"}
      />
    </Link>
  );
}
