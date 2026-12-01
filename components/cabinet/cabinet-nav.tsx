import { Suspense } from "react";
import { getDictionary } from "@/lib/i18n";
import { CabinetNavLinks } from "@/components/cabinet/cabinet-nav-links";
import { LogoutButton } from "@/components/shared/logout-button";

/** Kabinet ichidagi yorliqlar (server: matnlar) + faol yorliq (client: usePathname). */
async function CabinetNavInner() {
  const { t } = await getDictionary();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <CabinetNavLinks
        links={[
          { href: "/cabinet", label: t.cabinet.title, exact: true },
          { href: "/cabinet/calculations", label: t.cabinet.myCalculations },
          { href: "/", label: `+ ${t.cabinet.newCalc}`, exact: true },
        ]}
      />
      <div className="ml-auto">
        <LogoutButton label={t.auth.logout} />
      </div>
    </div>
  );
}

export function CabinetNav() {
  return (
    <Suspense fallback={<div className="h-9" />}>
      <CabinetNavInner />
    </Suspense>
  );
}
