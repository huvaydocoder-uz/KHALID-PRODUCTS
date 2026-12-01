import { LogOut } from "lucide-react";
import { logout } from "@/actions/users";
import { Button } from "@/components/ui/button";

/** Server komponent: oddiy forma, JavaScript'siz ham ishlaydi. */
export function LogoutButton({ label }: { label: string }) {
  return (
    <form action={logout}>
      <Button type="submit" variant="outline">
        <LogOut />
        {label}
      </Button>
    </form>
  );
}
