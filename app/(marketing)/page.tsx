import { getCatalog } from "@/lib/catalog";
import { dictionaries } from "@/lib/i18n/dictionaries";
import { getLocale } from "@/lib/i18n";
import { bothCalcLabels } from "@/lib/i18n/calc-labels";
import { getCurrentUser } from "@/lib/dal";
import { getUsdRate } from "@/lib/rates";
import { Calculator } from "@/components/calculator/calculator";

// Bosh sahifa: tezkor kalkulyator. Katalog serverda yuklanadi (keshlangan), jadval interaktivligi — klientda.
export default async function HomePage() {
  // Avval til (cookie) o'qiladi → sahifaning bu qismi faqat so'rov vaqtida render bo'ladi.
  // Shunda build paytida bazaga ulanish kerak bo'lmaydi (Vercel build bazaga bog'liq emas).
  const locale = await getLocale();
  const [catalog, user, rate] = await Promise.all([getCatalog(), getCurrentUser(), getUsdRate()]);
  const t = dictionaries[locale];

  return (
    <main className="mx-auto grid w-full max-w-7xl gap-5 px-4 pt-6">
      <section className="grid gap-1.5">
        <h1 className="metal-text text-2xl leading-tight font-black sm:text-4xl">{t.calc.heroTitle}</h1>
        <p className="max-w-3xl text-muted-foreground sm:text-lg">{t.calc.heroSubtitle}</p>
      </section>
      <Calculator
        catalog={catalog}
        locale={locale}
        labels={bothCalcLabels()}
        canSave={!!user}
        canEditPrices={user?.canEditPrices ?? false}
        rate={rate}
      />
    </main>
  );
}
