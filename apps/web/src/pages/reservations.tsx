import { Link, useParams } from "react-router";
import { Button } from "@/components/ui/button";
import { ReservationCard } from "@/components/reservation-card";
import { Empty, ErrorBox, Loading } from "@/components/query-state";
import { useReservations } from "@/lib/queries";

export function ReservationList() {
  const { data, error, isPending } = useReservations();
  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between"><h1 className="text-2xl font-semibold">Moje rezervace</h1>
        <Button asChild size="sm"><Link to="/rezervace/nova">Nová rezervace</Link></Button></div>
      {isPending ? <Loading /> : error ? <ErrorBox error={error} /> : data.length === 0
        ? <Empty>Zatím nemáte žádné rezervace.</Empty> : data.map(item => <ReservationCard key={item.id} item={item} />)}
    </section>
  );
}

export function ReservationDetail() {
  const { id } = useParams(); const { data, error, isPending } = useReservations();
  const item = data?.find(r => r.id === id);
  return (
    <section className="flex flex-col gap-4">
      <Button asChild variant="link" className="self-start px-0"><Link to="/rezervace">← Zpět na seznam</Link></Button>
      {isPending ? <Loading /> : error ? <ErrorBox error={error} /> : !item
        ? <Empty>Rezervace nebyla nalezena.</Empty> : <ReservationCard item={item} link={false} />}
    </section>
  );
}

export function Approvals() {
  const { data, error, isPending } = useReservations();
  const pending = data?.filter(r => r.status === "PENDING_APPROVAL") ?? [];
  return (
    <section className="flex flex-col gap-4">
      <h1 className="text-2xl font-semibold">Žádosti ke schválení</h1>
      {isPending ? <Loading /> : error ? <ErrorBox error={error} /> : pending.length === 0
        ? <Empty>Žádné žádosti nečekají na schválení.</Empty> : pending.map(item => <ReservationCard key={item.id} item={item} />)}
    </section>
  );
}
