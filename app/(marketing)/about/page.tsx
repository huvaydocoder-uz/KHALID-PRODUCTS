import type { Metadata } from "next";
import Link from "next/link";
import { Boxes, Recycle, Wallet, Truck } from "lucide-react";
import { getDictionary } from "@/lib/i18n";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Biz haqimizda / О компании" };

export default async function AboutPage() {
  const { t } = await getDictionary();
  const features = [
    { icon: Boxes, title: t.about.f1t, text: t.about.f1d },
    { icon: Recycle, title: t.about.f2t, text: t.about.f2d },
    { icon: Wallet, title: t.about.f3t, text: t.about.f3d },
    { icon: Truck, title: t.about.f4t, text: t.about.f4d },
  ];

  return (
    <main className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-10">
      <section className="grid gap-4">
        <h1 className="metal-text text-3xl font-black sm:text-4xl">{t.about.title}</h1>
        <p className="text-lg font-medium">{t.about.lead}</p>
        <p className="text-muted-foreground">{t.about.p1}</p>
        <p className="text-muted-foreground">{t.about.p2}</p>
      </section>
      <section className="grid gap-4 sm:grid-cols-2">
        {features.map(({ icon: Icon, title, text }) => (
          <div key={title} className="metal-surface flex gap-4 rounded-xl border p-5 shadow-sm">
            <span className="metal-button grid size-11 shrink-0 place-items-center rounded-lg">
              <Icon className="size-5" />
            </span>
            <div>
              <h2 className="font-semibold">{title}</h2>
              <p className="text-sm text-muted-foreground">{text}</p>
            </div>
          </div>
        ))}
      </section>
      <div className="flex flex-wrap gap-3">
        <Link href="/" className={buttonVariants({ size: "lg", className: "metal-button h-11 px-5" })}>
          {t.nav.calculator}
        </Link>
        <Link href="/contacts" className={buttonVariants({ size: "lg", variant: "outline", className: "h-11 px-5" })}>
          {t.nav.contacts}
        </Link>
      </div>
    </main>
  );
}
