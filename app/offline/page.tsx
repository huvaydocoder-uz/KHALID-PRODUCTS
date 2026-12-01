import type { Metadata } from "next";

export const metadata: Metadata = { title: "Internet yo'q" };

export default function OfflinePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
      <h1 className="text-2xl font-semibold">Internet aloqasi yo&apos;q</h1>
      <p className="text-muted-foreground">Нет подключения к интернету</p>
      <p className="max-w-sm text-sm text-muted-foreground">
        Aloqa tiklangach sahifani yangilang. / Обновите страницу после восстановления связи.
      </p>
    </main>
  );
}
