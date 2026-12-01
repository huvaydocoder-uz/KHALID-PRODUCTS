import { Phone, MapPin } from "lucide-react";
import { getDictionary } from "@/lib/i18n";
import { COMPANY, telHref } from "@/lib/company";
import { Logo } from "@/components/layout/logo";

export async function SiteFooter() {
  const { t } = await getDictionary();
  return (
    <footer className="metal-surface metal-edge-top relative mt-auto">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 py-8 text-sm sm:grid-cols-3">
        <div className="grid min-w-0 content-start gap-2">
          <Logo />
          <p className="text-muted-foreground">{t.footer.tagline}</p>
        </div>
        <div className="grid min-w-0 content-start gap-1.5">
          {COMPANY.phones.map((p) => (
            <a key={p} href={telHref(p)} className="flex items-center gap-2 hover:underline">
              <Phone className="size-4 text-muted-foreground" /> {p}
            </a>
          ))}
        </div>
        <div className="grid min-w-0 content-start gap-1.5">
          <a href={COMPANY.mapUrl} target="_blank" rel="noopener noreferrer" className="flex gap-2 hover:underline">
            <MapPin className="mt-0.5 size-4 shrink-0 text-muted-foreground" /> {t.contacts.addressValue}
          </a>
          <div className="flex flex-wrap gap-x-3 gap-y-1 pt-1">
            <a href={COMPANY.telegram} target="_blank" rel="noopener noreferrer" className="hover:underline">Telegram</a>
            <a href={COMPANY.instagram} target="_blank" rel="noopener noreferrer" className="hover:underline">Instagram</a>
            <a href={COMPANY.youtube} target="_blank" rel="noopener noreferrer" className="hover:underline">YouTube</a>
          </div>
        </div>
      </div>
      <div className="border-t px-4 py-3 text-center text-xs text-muted-foreground">
        © {COMPANY.legalName} · {t.footer.rights} ·{" "}
        <a href={COMPANY.site} className="hover:underline">khalidmetall.uz</a>
      </div>
    </footer>
  );
}

export function FooterFallback() {
  return <footer className="metal-surface metal-edge-top relative mt-auto h-40" />;
}
