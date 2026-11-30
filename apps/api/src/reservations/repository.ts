import type { PrismaClient, Reservation, ReservationStatus } from "../generated/prisma/client.js";

export interface NewReservation {
  patientId: string;
  doctorId: string;
  serviceId: string;
  startsAt: Date;
  endsAt: Date;
  status: ReservationStatus;
}

/** Persistence only; Reservation Service and Lifecycle own business validation. */
export function createReservationRepository(db: Pick<PrismaClient, "reservation">) {
  return {
    async create(input: NewReservation): Promise<Reservation> {
      return db.reservation.create({ data: input });
    },
    async findById(id: string): Promise<Reservation | null> {
      return db.reservation.findUnique({ where: { id } });
    },
    /** Read-only listing for one actor (BR-05 scoping is by the owning column). */
    async listFor(role: "patient" | "doctor", actorId: string) {
      return db.reservation.findMany({
        where: role === "patient" ? { patientId: actorId } : { doctorId: actorId },
        include: { patient: { select: { name: true } }, doctor: { select: { name: true } }, service: { select: { name: true } } },
        orderBy: { startsAt: "desc" },
      });
    },
  };
}

/** Public catalogue for the booking UI: doctors with their services and working windows. */
export async function listDoctors(db: Pick<PrismaClient, "doctor">) {
  const doctors = await db.doctor.findMany({
    orderBy: { name: "asc" },
    include: { services: { orderBy: { name: "asc" } }, workingWindows: { orderBy: [{ weekday: "asc" }, { startMinute: "asc" }] } },
  });
  return doctors.map(d => ({
    id: d.id, name: d.name, requiresApproval: d.requiresApproval,
    services: d.services.map(s => ({ id: s.id, name: s.name, durationMinutes: s.durationMinutes })),
    workingWindows: d.workingWindows.map(w => ({ weekday: w.weekday, startMinute: w.startMinute, endMinute: w.endMinute })),
  }));
}
