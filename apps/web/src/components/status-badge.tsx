import { Badge } from "@/components/ui/badge";
import type { ReservationStatus } from "@/lib/api";

const LABELS: Record<ReservationStatus, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  DRAFT: { label: "Koncept", variant: "outline" },
  CONFIRMED: { label: "Potvrzeno", variant: "default" },
  PENDING_APPROVAL: { label: "Čeká na schválení", variant: "secondary" },
  CANCELLED: { label: "Zrušeno", variant: "outline" },
  REJECTED: { label: "Zamítnuto", variant: "destructive" },
  EXPIRED: { label: "Vypršelo", variant: "destructive" },
};
export function StatusBadge({ status }: { status: ReservationStatus }) {
  const { label, variant } = LABELS[status];
  return <Badge variant={variant}>{label}</Badge>;
}
