import { AdminNav } from "@/components/admin/admin-nav";

// Huquq tekshiruvi har bir sahifada (requireAdmin) va har bir Server Action'da (getAdminOrNull).
// Layout'da emas: layout navigatsiyada qayta render bo'lmaydi, shuning uchun himoya uchun ishonchli emas.
export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div className="mx-auto grid w-full max-w-7xl gap-6 px-4 py-6">
      <AdminNav />
      {children}
    </div>
  );
}
