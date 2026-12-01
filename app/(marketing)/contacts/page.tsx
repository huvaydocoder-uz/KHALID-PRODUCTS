import type { Metadata } from "next";
import { MapPin, Phone, Send } from "lucide-react";
import { getDictionary } from "@/lib/i18n";
import { COMPANY, telHref } from "@/lib/company";
import { buttonVariants } from "@/components/ui/button";

export const metadata: Metadata = { title: "Kontaktlar / Контакты" };

export default async function ContactsPage() {
  const { t } = await getDictionary();

  return (
    <main className="mx-auto grid w-full max-w-5xl gap-8 px-4 py-10">
      <section className="grid gap-2">
        <h1 className="metal-text text-3xl font-black sm:text-4xl">{t.contacts.title}</h1>
        <p className="text-lg text-muted-foreground">{t.contacts.lead}</p>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="metal-surface grid content-start gap-3 rounded-xl border p-5 shadow-sm">
          <h2 className="flex items-center gap-2 font-semibold">
            <Phone className="size-5" /> {t.contacts.phones}
          </h2>
          {COMPANY.phones.map((p) => (
            <a key={p} href={telHref(p)} className="tabular text-xl font-bold hover:underline">
              {p}
            </a>
          ))}
          <a
            href={COMPANY.telegramDirect}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ size: "lg", className: "metal-button mt-2 h-11 w-fit px-5" })}
          >
            <Send /> {t.contacts.writeTelegram}
          </a>
        </section>

        <section className="metal-surface grid content-start gap-3 rounded-xl border p-5 shadow-sm">
          <h2 className="flex items-center gap-2 font-semibold">
            <MapPin className="size-5" /> {t.contacts.address}
          </h2>
          <p className="text-lg">{t.contacts.addressValue}</p>
          <a
            href={COMPANY.mapUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonVariants({ size: "lg", variant: "outline", className: "h-11 w-fit px-5" })}
          >
            {t.contacts.map}
          </a>
          <h2 className="mt-3 font-semibold">{t.contacts.social}</h2>
          <div className="flex flex-wrap gap-2">
            {[
              ["Telegram", COMPANY.telegram],
              ["Instagram", COMPANY.instagram],
              ["YouTube", COMPANY.youtube],
            ].map(([label, href]) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" className={buttonVariants({ variant: "outline" })}>
                {label}
              </a>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
