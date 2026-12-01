"use client";

import { useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { FONT_KEY, FONT_STEPS } from "@/lib/preferences";

function subscribe(cb: () => void) {
  const obs = new MutationObserver(cb);
  obs.observe(document.documentElement, { attributes: true, attributeFilter: ["style"] });
  return () => obs.disconnect();
}
const readScale = () =>
  parseFloat(document.documentElement.style.getPropertyValue("--km-font-scale") || "1") || 1;

export function FontSizeControls({ smaller, larger }: { smaller: string; larger: string }) {
  const scale = useSyncExternalStore(subscribe, readScale, () => 1);
  const idx = FONT_STEPS.findIndex((s) => Math.abs(s - scale) < 0.01);
  const current = idx === -1 ? FONT_STEPS.indexOf(1) : idx;

  function apply(i: number) {
    const value = FONT_STEPS[Math.min(FONT_STEPS.length - 1, Math.max(0, i))];
    document.documentElement.style.setProperty("--km-font-scale", String(value));
    try {
      localStorage.setItem(FONT_KEY, String(value));
    } catch {}
  }

  return (
    <div className="flex items-center rounded-lg border bg-background/60" role="group">
      <Button
        variant="ghost"
        size="icon-lg"
        className="rounded-r-none text-xs font-bold"
        onClick={() => apply(current - 1)}
        disabled={current <= 0}
        aria-label={smaller}
        title={smaller}
      >
        A−
      </Button>
      <Button
        variant="ghost"
        size="icon-lg"
        className="rounded-l-none text-base font-bold"
        onClick={() => apply(current + 1)}
        disabled={current >= FONT_STEPS.length - 1}
        aria-label={larger}
        title={larger}
      >
        A+
      </Button>
    </div>
  );
}
