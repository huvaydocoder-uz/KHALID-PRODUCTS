import { Suspense } from "react";
import { SiteHeader, HeaderFallback } from "@/components/layout/site-header";
import { SiteFooter, FooterFallback } from "@/components/layout/site-footer";

export default function GroupLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      {/* Header foydalanuvchi va tilni o'qiydi → Suspense ichida, qolgan sahifa kutib turmaydi */}
      <Suspense fallback={<HeaderFallback />}>
        <SiteHeader />
      </Suspense>
      <div className="flex flex-1 flex-col">{children}</div>
      <Suspense fallback={<FooterFallback />}>
        <SiteFooter />
      </Suspense>
    </>
  );
}
