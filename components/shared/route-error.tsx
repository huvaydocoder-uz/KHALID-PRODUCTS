"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";

/** Barcha error.tsx fayllari uchun umumiy xatolik ekrani (ikki tilda). */
export function RouteError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
      <h2 className="text-xl font-semibold">Xatolik yuz berdi · Произошла ошибка</h2>
      <p className="max-w-md text-sm text-muted-foreground">
        Sahifani yuklab bo&apos;lmadi. Qaytadan urinib ko&apos;ring. / Не удалось загрузить страницу.
      </p>
      {error.digest && <code className="text-xs text-muted-foreground">#{error.digest}</code>}
      <Button onClick={reset} variant="outline">Qayta urinish · Повторить</Button>
    </main>
  );
}
