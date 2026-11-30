import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSession } from "./session";
import type { Operation } from "./api";

export function useDoctors() {
  const { client, role } = useSession();
  return useQuery({ queryKey: [role, "doctors"], queryFn: () => client.doctors(), staleTime: 60_000 });
}
export function useReservations() {
  const { client, role } = useSession();
  return useQuery({ queryKey: [role, "reservations"], queryFn: () => client.reservations() });
}
export function useAvailability(doctorId: string, serviceId: string, startsAt: string[]) {
  const { client, role } = useSession();
  return useQuery({
    queryKey: [role, "availability", doctorId, serviceId, startsAt],
    queryFn: () => Promise.all(startsAt.map(async s => ({ startsAt: s, available: (await client.availability({ doctorId, serviceId, startsAt: s })).available }))),
    enabled: startsAt.length > 0,
  });
}
export function useChange() {
  const { client, role } = useSession(); const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, operation }: { id: string; operation: Operation }) => client.change(id, operation),
    // An expiry is committed even when the caller receives 409, so always refresh.
    onSettled: () => qc.invalidateQueries({ queryKey: [role, "reservations"] }),
  });
}
export function useCreateReservation() {
  const { client, role, patientId } = useSession(); const qc = useQueryClient();
  return useMutation({
    mutationFn: (v: { doctorId: string; serviceId: string; startsAt: string }) => client.create({ patientId, ...v }),
    onSettled: () => qc.invalidateQueries({ queryKey: [role, "reservations"] }),
  });
}
