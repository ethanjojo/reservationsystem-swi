import { Link } from "react-router";
import { Button } from "@/components/ui/button";
import { useSession } from "@/lib/session";

export function Home() {
  const { role } = useSession();
  return (
    <section className="flex flex-col gap-4">
      <p className="text-sm font-medium text-muted-foreground">BookerDoc</p>
      <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">Váš další termín u lékaře.</h1>
      <p className="text-muted-foreground">Vyberte si službu a čas, který vám vyhovuje.</p>
      <div className="flex gap-2">
        {role === "patient" ? (<>
          <Button asChild><Link to="/rezervace/nova">Objednat se</Link></Button>
          <Button asChild variant="outline"><Link to="/rezervace">Moje rezervace</Link></Button>
        </>) : <Button asChild><Link to="/lekar/schvalovani">Žádosti ke schválení</Link></Button>}
      </div>
    </section>
  );
}
