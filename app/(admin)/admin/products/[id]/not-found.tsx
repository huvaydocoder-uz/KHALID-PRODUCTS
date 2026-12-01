import Link from "next/link";

export default function ProductNotFound() {
  return (
    <main className="grid justify-items-center gap-3 rounded-xl border border-dashed bg-card p-10 text-center">
      <h2 className="text-xl font-semibold">404</h2>
      <p className="text-muted-foreground">Mahsulot topilmadi · Товар не найден</p>
      <Link href="/admin/products" className="underline">← Mahsulotlar / Товары</Link>
    </main>
  );
}
