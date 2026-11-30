import type { ReactNode } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { errorMessage } from "@/lib/errors";

export function Loading() { return <div className="flex flex-col gap-3" aria-busy="true"><Skeleton className="h-24" /><Skeleton className="h-24" /></div>; }
export function ErrorBox({ error }: { error: unknown }) {
  return <Alert variant="destructive"><AlertTitle>Chyba</AlertTitle><AlertDescription>{errorMessage(error)}</AlertDescription></Alert>;
}
export function Empty({ children }: { children: ReactNode }) { return <p className="text-muted-foreground">{children}</p>; }
