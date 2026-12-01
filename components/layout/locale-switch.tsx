import { setLocale } from "@/actions/preferences";
import { Button } from "@/components/ui/button";
import type { AppLocale } from "@/lib/i18n";

/** Bir bosishda UZ ⇄ RU. Oddiy forma — JavaScript yuklanmasdan ham ishlaydi. */
export function LocaleSwitch({ locale, label, title }: { locale: AppLocale; label: string; title: string }) {
  return (
    <form action={setLocale}>
      <input type="hidden" name="locale" value={locale === "uz" ? "ru" : "uz"} />
      <Button type="submit" variant="outline" size="lg" className="w-12 font-bold tracking-wider" title={title} aria-label={title}>
        {label}
      </Button>
    </form>
  );
}
