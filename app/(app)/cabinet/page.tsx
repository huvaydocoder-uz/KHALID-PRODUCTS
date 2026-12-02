import type { Metadata } from "next";
import Link from "next/link";
import { currentUserHasPassword, requireUser } from "@/lib/dal";
import { getDictionary } from "@/lib/i18n";
import { getMyStats } from "@/lib/data/calculations";
import { formatNumber } from "@/lib/calc";
import { buttonVariants } from "@/components/ui/button";
import { CalculationsTable } from "@/components/cabinet/calculations-table";
import { EmptyState } from "@/components/cabinet/empty-state";
import { ProfileForm } from "@/components/cabinet/profile-form";
import { ChangePasswordForm } from "@/components/cabinet/change-password-form";

export const metadata: Metadata = { title: "Kabinet / Кабинет" };

export default async function CabinetPage({ searchParams }: PageProps<"/cabinet">) {
  const [user, { t }, sp] = await Promise.all([requireUser(), getDictionary(), searchParams]);
  const [stats, hasPassword] = await Promise.all([getMyStats(user), currentUserHasPassword(user.id)]);

  const cards = [
    { label: t.cabinet.statsTotal, value: formatNumber(stats.total) },
    { label: t.cabinet.statsDraft, value: formatNumber(stats.drafts) },
    { label: t.cabinet.statsConfirmed, value: formatNumber(stats.confirmed) },
    { label: t.cabinet.statsSum, value: `${formatNumber(stats.confirmedSum)} ${t.common.currency}` },
  ];

  return (
    <main className="grid gap-6">
      {sp.denied === "admin" && (
        <p role="alert" className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {t.auth.deniedAdmin}
        </p>
      )}

      <section>
        <p className="text-sm text-muted-foreground">{t.cabinet.welcome},</p>
        <h1 className="metal-text text-2xl font-black sm:text-3xl">{user.name ?? user.email}</h1>
      </section>

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((c) => (
          <div key={c.label} className="metal-surface rounded-xl border p-4 shadow-sm">
            <div className="text-xs text-muted-foreground">{c.label}</div>
            <div className="tabular mt-1 text-xl font-bold sm:text-2xl">{c.value}</div>
          </div>
        ))}
      </section>

      <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
        <section className="grid content-start gap-3">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">{t.cabinet.recent}</h2>
            {stats.total > 0 && (
              <Link href="/cabinet/calculations" className={buttonVariants({ variant: "ghost" })}>
                {t.cabinet.viewAll} →
              </Link>
            )}
          </div>
          {stats.recent.length ? (
            <CalculationsTable rows={stats.recent} t={t} />
          ) : (
            <EmptyState title={t.cabinet.empty} hint={t.cabinet.emptyHint} action={{ href: "/", label: t.cabinet.newCalc }} />
          )}
        </section>

        <section className="grid content-start gap-3 rounded-xl border bg-card p-4 shadow-sm">
          <h2 className="text-lg font-semibold">{t.cabinet.profile}</h2>
          <ProfileForm
            initial={{ name: user.name ?? "", phone: user.phone ?? "", email: user.email }}
            t={{ auth: t.auth, cabinet: t.cabinet, errors: t.errors }}
          />
          <div className="mt-2 grid gap-3 border-t pt-4">
            <h2 className="text-lg font-semibold">{t.cabinet.changePassword}</h2>
            <ChangePasswordForm hasPassword={hasPassword} t={{ cabinet: t.cabinet, errors: t.errors, auth: t.auth }} />
          </div>
        </section>
      </div>
    </main>
  );
}
