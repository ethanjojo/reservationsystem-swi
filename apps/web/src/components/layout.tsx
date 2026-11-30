import { NavLink, Outlet } from "react-router";
import { Toaster } from "@/components/ui/sonner";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/session";

const link = ({ isActive }: { isActive: boolean }) => `text-sm ${isActive ? "font-semibold" : "text-muted-foreground"} hover:text-foreground`;
export function Layout() {
  const { role, setRole } = useSession();
  return (
    <div className="min-h-svh">
      <div className="bg-muted px-4 py-2 text-center text-xs text-muted-foreground" role="note">
        Demo režim – role se volí bez přihlášení.
      </div>
      <header className="border-b">
        <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <NavLink to="/" className="font-semibold">BookerDoc</NavLink>
          <nav aria-label="Hlavní navigace" className="flex items-center gap-4">
            {role === "patient" ? (<>
              <NavLink to="/rezervace/nova" className={link}>Nová rezervace</NavLink>
              <NavLink to="/rezervace" end className={link}>Moje rezervace</NavLink>
            </>) : <NavLink to="/lekar/schvalovani" className={link}>Ke schválení</NavLink>}
          </nav>
          <div className="flex gap-1" role="group" aria-label="Role (demo)">
            <Button size="sm" variant={role === "patient" ? "default" : "outline"} aria-pressed={role === "patient"} onClick={() => setRole("patient")}>Pacient</Button>
            <Button size="sm" variant={role === "doctor" ? "default" : "outline"} aria-pressed={role === "doctor"} onClick={() => setRole("doctor")}>Lékař</Button>
          </div>
        </div>
      </header>
      <main className="mx-auto flex max-w-3xl flex-col gap-6 px-4 py-8"><Outlet /></main>
      <Toaster />
    </div>
  );
}
