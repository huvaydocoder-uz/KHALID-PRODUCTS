import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { requireAdmin } from "@/lib/dal";
import { getDictionary } from "@/lib/i18n";
import { getAdminUsers } from "@/lib/data/admin";
import { adminListSchema } from "@/lib/validations/admin";
import { formatDate } from "@/lib/format-date";
import { cn } from "@/lib/utils";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/shared/pagination";
import { UserActions } from "@/components/admin/user-actions";

export const metadata: Metadata = { title: "Foydalanuvchilar / Пользователи" };

export default async function AdminUsersPage({ searchParams }: PageProps<"/admin/users">) {
  const [me, { t }, sp] = await Promise.all([requireAdmin("/admin/users"), getDictionary(), searchParams]);
  const f = adminListSchema.parse({ q: sp.q, page: sp.page });
  const page = f.page ?? 1;
  const { rows, total, pages } = await getAdminUsers({ q: f.q, page });

  return (
    <main className="grid gap-4">
      <h2 className="text-xl font-semibold">
        {t.admin.users} <span className="text-base font-normal text-muted-foreground">· {total}</span>
      </h2>

      <form className="flex flex-wrap gap-2" role="search">
        <div className="relative min-w-0 flex-1 basis-60">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input name="q" defaultValue={f.q} placeholder={t.admin.searchUsers} className="h-10 bg-card pl-9" aria-label={t.admin.searchUsers} />
        </div>
        <Button type="submit" variant="outline" className="h-10">
          {t.admin.filter}
        </Button>
        {f.q && (
          <Link href="/admin/users" className={buttonVariants({ variant: "ghost", className: "h-10" })}>
            {t.admin.reset}
          </Link>
        )}
      </form>

      {rows.length === 0 ? (
        <p className="rounded-xl border border-dashed bg-card p-10 text-center text-muted-foreground">{t.admin.noRows}</p>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card shadow-sm">
          <table className="w-full min-w-[46rem] text-sm">
            <thead className="metal-surface text-xs text-muted-foreground uppercase">
              <tr className="[&>th]:px-3 [&>th]:py-2.5 [&>th]:text-left [&>th]:font-semibold">
                <th>{t.admin.colUser}</th>
                <th>{t.admin.colRole}</th>
                <th>{t.admin.colStatus}</th>
                <th className="text-right!">{t.admin.colCalcs}</th>
                <th>{t.admin.colRegistered}</th>
                <th className="text-right!">{t.admin.colActions}</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((u) => (
                <tr key={u.id} className={cn("border-t align-middle [&>td]:px-3 [&>td]:py-2.5", !u.isActive && "bg-destructive/5")}>
                  <td>
                    <div className="font-medium">{u.name ?? "—"}</div>
                    <div className="text-xs text-muted-foreground">
                      {u.email}
                      {u.phone && ` · ${u.phone}`}
                    </div>
                    <div className="text-[0.7rem] text-muted-foreground">{u.providers.join(", ")}</div>
                  </td>
                  <td>
                    <span className={cn("rounded-full px-2 py-0.5 text-xs font-semibold", u.role === "ADMIN" ? "metal-button" : "bg-secondary")}>
                      {u.role === "ADMIN" ? t.admin.roleADMIN : t.admin.roleUSER}
                    </span>
                  </td>
                  <td>
                    <span className={cn("text-xs font-semibold", u.isActive ? "text-success" : "text-destructive")}>
                      {u.isActive ? t.admin.activeUser : t.admin.blocked}
                    </span>
                  </td>
                  <td className="tabular text-right">
                    {u.calculations > 0 ? (
                      <Link href={`/admin/calculations?q=${encodeURIComponent(u.email)}`} className="hover:underline">
                        {u.calculations}
                      </Link>
                    ) : (
                      0
                    )}
                  </td>
                  <td className="whitespace-nowrap text-muted-foreground">{formatDate(u.createdAt)}</td>
                  <td>
                    <UserActions user={u} isSelf={u.id === me.id} t={{ admin: t.admin, errors: t.errors }} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination
        page={page}
        pages={pages}
        basePath="/admin/users"
        params={{ q: f.q }}
        labels={{ prev: t.cabinet.prev, next: t.cabinet.next, page: t.cabinet.pageOf }}
      />
    </main>
  );
}
