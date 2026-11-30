import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription,
  AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useChange } from "@/lib/queries";
import { errorMessage } from "@/lib/errors";
import { useSession } from "@/lib/session";
import type { Operation, ReservationStatus } from "@/lib/api";

const DONE: Record<Operation, string> = {
  confirm: "Rezervace byla odeslána ke zpracování.", cancel: "Rezervace byla zrušena.",
  approve: "Rezervace byla schválena.", reject: "Rezervace byla zamítnuta.",
};
/** Which operations to offer is only a hint; the API remains the authority (ADR-007). */
export function offeredOperations(role: "patient" | "doctor", status: ReservationStatus): Operation[] {
  if (role === "doctor") return status === "PENDING_APPROVAL" ? ["approve", "reject"] : [];
  if (status === "DRAFT") return ["confirm", "cancel"];
  if (status === "CONFIRMED" || status === "PENDING_APPROVAL") return ["cancel"];
  return [];
}

export function ReservationActions({ id, status }: { id: string; status: ReservationStatus }) {
  const { role } = useSession(); const change = useChange();
  const run = (operation: Operation) => change.mutate({ id, operation }, {
    onSuccess: () => toast.success(DONE[operation]), onError: error => toast.error(errorMessage(error)),
  });
  const operations = offeredOperations(role, status);
  if (operations.length === 0) return null;
  const button = (operation: Operation, label: string, variant: "default" | "outline" | "destructive") =>
    <Button key={operation} variant={variant} disabled={change.isPending} onClick={() => run(operation)}>{label}</Button>;
  return (
    <div className="flex flex-wrap gap-2">
      {operations.includes("confirm") && button("confirm", "Potvrdit rezervaci", "default")}
      {operations.includes("approve") && button("approve", "Schválit", "default")}
      {operations.includes("reject") && button("reject", "Zamítnout", "destructive")}
      {operations.includes("cancel") && (
        <AlertDialog>
          <AlertDialogTrigger asChild><Button variant="outline" disabled={change.isPending}>Zrušit rezervaci</Button></AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Zrušit rezervaci?</AlertDialogTitle>
              <AlertDialogDescription>Potvrzenou rezervaci lze zrušit nejpozději 24 hodin před začátkem.</AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Ponechat</AlertDialogCancel>
              <AlertDialogAction onClick={() => run("cancel")}>Zrušit rezervaci</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      )}
    </div>
  );
}
