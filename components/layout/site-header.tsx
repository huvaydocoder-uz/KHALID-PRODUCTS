import Link from "next/link";
import type { ReactNode } from "react";
import { LogIn, UserRound, ShieldCheck } from "lucide-react";
import { getDictionary } from "@/lib/i18n";
import { getCurrentUser } from "@/lib/dal";
import { cn } from "@/lib/utils";
import { buttonVariants } from "@/components/ui/button";
import { Logo } from "@/components/layout/logo";
import { LocaleSwitch } from "@/components/layout/locale-switch";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { FontSizeControls } from "@/components/layout/font-size-controls";
import { MobileNav } from "@/components/layout/mobile-nav";

/** Yuqori panel: logotip, menyu, til, shrift A−/A+, mavzu, kirish/kabinet. */
export async function SiteHeader() {
  const [{ locale, t }, user] = await Promise.all([getDictionary(), getCurrentUser()]);
  const links = [
    { href: "/", label: t.nav.calculator },
    { href: "/about", label: t.nav.about },
    { href: "/contacts", label: t.nav.contacts },
  ];
  const accountLink = user ? { href: "/cabinet", label: t.common.cabinet } : { href: "/login", label: t.nav.login };

  return (
    <HeaderShell>
      <Logo />
      <nav className="ml-6 hidden items-center gap-1 lg:flex" aria-label={t.nav.menu}>
        {links.map((l) => (
          <Link key={l.href} href={l.href} className={buttonVariants({ variant: "ghost", size: "lg" })}>
            {l.label}
          </Link>
        ))}
      </nav>
      <div className="ml-auto flex items-center gap-1.5">
        <LocaleSwitch locale={locale} label={t.prefs.switchTo} title={t.prefs.switchToLabel} />
        <div className="hidden sm:block">
          <FontSizeControls smaller={t.prefs.fontSmaller} larger={t.prefs.fontLarger} />
        </div>
        <ThemeToggle lightLabel={t.prefs.themeLight} darkLabel={t.prefs.themeDark} />
        {user?.role === "ADMIN" && (
          <Link
            href="/admin"
            className={buttonVariants({ variant: "ghost", size: "icon-lg" })}
            title={t.common.admin}
            aria-label={t.common.admin}
          >
            <ShieldCheck />
          </Link>
        )}
        <Link href={accountLink.href} className={cn(buttonVariants({ variant: "outline", size: "lg" }), "hidden sm:inline-flex")}>
          {user ? <UserRound /> : <LogIn />}
          {accountLink.label}
        </Link>
        <MobileNav
          links={[...links, accountLink]}
          menuLabel={t.nav.menu}
          fontSmaller={t.prefs.fontSmaller}
          fontLarger={t.prefs.fontLarger}
        />
      </div>
    </HeaderShell>
  );
}

export function HeaderShell({ children }: { children?: ReactNode }) {
  return (
    <header className="metal-surface metal-edge-bottom sticky top-0 z-40 shadow-sm">
      <div className="mx-auto flex h-16 w-full max-w-7xl items-center gap-2 px-4">{children}</div>
    </header>
  );
}

/** Header yuklanguncha ko'rinadigan statik qobiq. */
export function HeaderFallback() {
  return (
    <HeaderShell>
      <Logo />
    </HeaderShell>
  );
}
