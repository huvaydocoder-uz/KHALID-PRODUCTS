import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getDictionary } from "@/lib/i18n";
import { getCurrentUser } from "@/lib/dal";
import { googleEnabled } from "@/lib/auth";
import { AuthCard } from "@/components/auth/auth-card";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = { title: "Ro'yxatdan o'tish / Регистрация" };

export default async function RegisterPage() {
  // Allaqachon kirgan (va bloklanmagan) foydalanuvchi — kabinetga
  if (await getCurrentUser()) redirect("/cabinet");
  const { t } = await getDictionary();

  return (
    <AuthCard
      title={t.auth.registerTitle}
      subtitle={t.auth.registerSubtitle}
      google={googleEnabled ? { label: t.auth.google, or: t.common.or, callbackUrl: "/cabinet" } : undefined}
      footer={
        <span>
          {t.auth.haveAccount}{" "}
          <Link href="/login" className="font-medium text-foreground underline underline-offset-4">
            {t.auth.loginButton}
          </Link>
        </span>
      }
    >
      <RegisterForm t={{ auth: t.auth, errors: t.errors }} />
    </AuthCard>
  );
}
