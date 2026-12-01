import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";

export default function CalculationNotFound() {
  return (
    <main className="grid justify-items-center gap-3 rounded-xl border border-dashed bg-card px-6 py-14 text-center">
      <h1 className="text-xl font-semibold">404</h1>
      <p className="text-muted-foreground">
        Hisob-kitob topilmadi yoki sizga tegishli emas.
        <br />
        Расчёт не найден или принадлежит другому пользователю.
      </p>
      <Link href="/cabinet/calculations" className={buttonVariants({ variant: "outline" })}>
        ← Ro&apos;yxat / Список
      </Link>
    </main>
  );
}
