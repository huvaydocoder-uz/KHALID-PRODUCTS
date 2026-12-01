import { CabinetNav } from "@/components/cabinet/cabinet-nav";

export default function CabinetLayout({ children }: LayoutProps<"/cabinet">) {
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-6 px-4 py-6">
      <CabinetNav />
      {children}
    </div>
  );
}
