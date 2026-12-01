import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { getCurrentUser } from "@/lib/dal";
import { googleEnabled } from "@/lib/auth";
import { safeRedirect } from "@/lib/validations/auth";
import { AuthCard } from "@/components/auth/auth-card";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = { title: "Kirish / Вход" };

export default async function LoginPage({ searchParams }: PageProps<"/login">) {
  // Allaqachon kirgan (va bloklanmagan) foydalanuvchi — kabinetga
  if (await getCurrentUser()) redirect("/cabinet");
  const [{ t }, sp] = await Promise.all([getDictionary(), searchParams]);
  const callbackUrl = safeRedirect(sp.callbackUrl);

  return (
    <AuthCard
      title={t.auth.loginTitle}
      subtitle={t.auth.loginSubtitle}
      google={googleEnabled ? { label: t.auth.google, or: t.common.or, callbackUrl } : undefined}
      footer={
        <span>
          {t.auth.noAccount}{" "}
          <Link href="/register" className="font-medium text-foreground underline underline-offset-4">
            {t.auth.registerButton}
          </Link>
        </span>
      }
    >
      <LoginForm t={{ auth: t.auth, errors: t.errors }} callbackUrl={callbackUrl} />
    </AuthCard>
  );
}
