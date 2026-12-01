"use client";

import Link from "next/link";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FontSizeControls } from "@/components/layout/font-size-controls";

type Props = {
  links: { href: string; label: string }[];
  menuLabel: string;
  fontSmaller: string;
  fontLarger: string;
};

/** Telefon/planshet uchun ochiladigan menyu (lg dan kichik ekranlarda). */
export function MobileNav({ links, menuLabel, fontSmaller, fontLarger }: Props) {
  const [open, setOpen] = useState(false);
  return (
    <div className="lg:hidden">
      <Button variant="ghost" size="icon-lg" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-label={menuLabel}>
        {open ? <X /> : <Menu />}
      </Button>
      {open && (
        <div className="metal-surface absolute inset-x-0 top-16 border-b shadow-lg">
          <nav className="mx-auto grid max-w-7xl gap-1 p-3" aria-label={menuLabel}>
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-3 text-base font-medium hover:bg-muted"
              >
                {l.label}
              </Link>
            ))}
            <div className="px-3 pt-2 sm:hidden">
              <FontSizeControls smaller={fontSmaller} larger={fontLarger} />
            </div>
          </nav>
        </div>
      )}
    </div>
  );
}
