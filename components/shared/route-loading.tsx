import { Skeleton } from "@/components/ui/skeleton";

/** Barcha loading.tsx fayllari uchun umumiy skelet. */
export function RouteLoading({ variant = "page" }: { variant?: "page" | "card" }) {
  if (variant === "card") {
    return (
      <main className="flex flex-1 items-center justify-center px-4 py-10" aria-busy="true">
        <Skeleton className="h-[460px] w-full max-w-md rounded-xl" />
      </main>
    );
  }
  return (
    <main className="mx-auto grid w-full max-w-6xl flex-1 gap-4 p-4 sm:p-6" aria-busy="true">
      <Skeleton className="h-9 w-56" />
      <Skeleton className="h-24 w-full" />
      <Skeleton className="h-64 w-full" />
    </main>
  );
}
