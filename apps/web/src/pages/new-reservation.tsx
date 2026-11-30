import { useMemo, useState } from "react";
import { cs } from "react-day-picker/locale";
import { useNavigate } from "react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Empty, ErrorBox, Loading } from "@/components/query-state";
import { useAvailability, useCreateReservation, useDoctors } from "@/lib/queries";
import { candidateStarts } from "@/lib/slots";
import { errorMessage } from "@/lib/errors";
import { formatDateTime, formatTime } from "@/lib/time";
import { useSession } from "@/lib/session";

export function NewReservation() {
  const { role } = useSession(); const navigate = useNavigate();
  const doctors = useDoctors(); const create = useCreateReservation();
  const [doctorId, setDoctorId] = useState(""); const [serviceId, setServiceId] = useState("");
  const [day, setDay] = useState<Date | undefined>(); const [slot, setSlot] = useState("");
  const doctor = doctors.data?.find(d => d.id === doctorId);
  const service = doctor?.services.find(s => s.id === serviceId);
  const [now] = useState(() => new Date());
  const starts = useMemo(() => doctor && service && day
    ? candidateStarts(day.getFullYear(), day.getMonth() + 1, day.getDate(), doctor.workingWindows, service.durationMinutes, now) : [],
  [doctor, service, day, now]);
  const availability = useAvailability(doctorId, serviceId, starts);
  const free = availability.data?.filter(s => s.available) ?? [];

  if (role !== "patient") return <Empty>Rezervaci může vytvořit pouze pacient. Přepněte roli v záhlaví.</Empty>;
  if (doctors.isPending) return <Loading />;
  if (doctors.error) return <ErrorBox error={doctors.error} />;

  const workdays = new Set(doctor?.workingWindows.map(w => w.weekday));
  const submit = () => create.mutate({ doctorId, serviceId, startsAt: slot }, {
    onSuccess: r => { toast.success("Rezervace je připravena. Potvrďte ji."); void navigate(`/rezervace/${r.id}`); },
    onError: e => toast.error(errorMessage(e)),
  });
  return (
    <section className="flex flex-col gap-6">
      <h1 className="text-2xl font-semibold">Nová rezervace</h1>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="doctor">Lékař</Label>
          <Select value={doctorId} onValueChange={v => { setDoctorId(v); setServiceId(""); setSlot(""); }}>
            <SelectTrigger id="doctor" className="w-full"><SelectValue placeholder="Vyberte lékaře" /></SelectTrigger>
            <SelectContent>{doctors.data.map(d => <SelectItem key={d.id} value={d.id}>{d.name}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="service">Služba</Label>
          <Select value={serviceId} disabled={!doctor} onValueChange={v => { setServiceId(v); setSlot(""); }}>
            <SelectTrigger id="service" className="w-full"><SelectValue placeholder="Vyberte službu" /></SelectTrigger>
            <SelectContent>{doctor?.services.map(s => <SelectItem key={s.id} value={s.id}>{s.name} ({s.durationMinutes} min)</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>
      {service && (
        <div className="flex flex-col gap-2">
          <Label>Den</Label>
          <Calendar mode="single" locale={cs} weekStartsOn={1} selected={day} onSelect={d => { setDay(d); setSlot(""); }} className="self-start rounded-md border"
            disabled={d => d < new Date(new Date().setHours(0, 0, 0, 0)) || !workdays.has(d.getDay() || 7)} />
        </div>
      )}
      {service && day && (
        <div className="flex flex-col gap-2">
          <Label>Volné časy</Label>
          {availability.isPending && starts.length > 0 ? <Loading /> : availability.error ? <ErrorBox error={availability.error} />
            : free.length === 0 ? <Empty>V tento den nejsou žádné volné termíny.</Empty> : (
            <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Volné časy">
              {free.map(s => <Button key={s.startsAt} role="radio" aria-checked={slot === s.startsAt}
                variant={slot === s.startsAt ? "default" : "outline"} onClick={() => setSlot(s.startsAt)}>{formatTime(s.startsAt)}</Button>)}
            </div>)}
        </div>
      )}
      {slot && doctor && service && (
        <Card>
          <CardHeader><CardTitle className="text-base">Shrnutí</CardTitle></CardHeader>
          <CardContent className="flex flex-col gap-3 text-sm">
            <p>{service.name} – {doctor.name}</p><p>{formatDateTime(slot)}</p>
            {doctor.requiresApproval && <p className="text-muted-foreground">Tento lékař rezervace schvaluje ručně.</p>}
            <Button className="self-start" disabled={create.isPending} onClick={submit}>Pokračovat</Button>
          </CardContent>
        </Card>
      )}
    </section>
  );
}
