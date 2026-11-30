import { Link } from "react-router";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatusBadge } from "@/components/status-badge";
import { ReservationActions } from "@/components/reservation-actions";
import { useSession } from "@/lib/session";
import { formatRange, formatDateTime } from "@/lib/time";
import type { ReservationListItem } from "@/lib/api";

export function ReservationCard({ item, link = true }: { item: ReservationListItem; link?: boolean }) {
  const { role } = useSession();
  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between gap-2">
        <CardTitle className="text-base">
          {link ? <Link className="hover:underline" to={`/rezervace/${item.id}`}>{item.serviceName}</Link> : item.serviceName}
        </CardTitle>
        <StatusBadge status={item.status} />
      </CardHeader>
      <CardContent className="flex flex-col gap-3 text-sm">
        <p>{formatRange(item.startsAt, item.endsAt)}</p>
        <p className="text-muted-foreground">{role === "doctor" ? `Pacient: ${item.patientName}` : `Lékař: ${item.doctorName}`}</p>
        {item.status === "PENDING_APPROVAL" && item.approvalExpiresAt && (
          <p className="text-muted-foreground">Žádost platí do {formatDateTime(item.approvalExpiresAt)}.</p>
        )}
        <ReservationActions id={item.id} status={item.status} />
      </CardContent>
    </Card>
  );
}
