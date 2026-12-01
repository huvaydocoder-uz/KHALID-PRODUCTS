"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

type NavLink = { href: string; label: string; exact?: boolean };

export function CabinetNavLinks({ links }: { links: NavLink[] }) {
  const pathname = usePathname();
  return (
    <nav className="-mx-1 flex flex-wrap gap-1" aria-label="Cabinet">
      {links.map((l) => {
        const active = l.exact ? pathname === l.href : pathname.startsWith(l.href);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "inline-flex h-9 items-center rounded-full border px-4 text-sm font-medium transition-colors",
              active ? "metal-button" : "bg-card hover:bg-muted"
            )}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
