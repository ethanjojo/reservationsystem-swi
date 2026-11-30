export class ApiError extends Error {
  constructor(public readonly status: number, public readonly code: string) { super(code); }
}

export type ReservationStatus = "DRAFT" | "CONFIRMED" | "CANCELLED" | "PENDING_APPROVAL" | "REJECTED" | "EXPIRED";
export interface Service { id: string; name: string; durationMinutes: number }
export interface WorkingWindow { weekday: number; startMinute: number; endMinute: number }
export interface Doctor { id: string; name: string; requiresApproval: boolean; services: Service[]; workingWindows: WorkingWindow[] }
export interface Reservation {
  id: string; status: ReservationStatus; startsAt: string; endsAt: string;
  approvalRequestedAt: string | null; approvalExpiresAt: string | null;
}
export interface ReservationListItem extends Reservation {
  patientId: string; doctorId: string; serviceId: string; patientName: string; doctorName: string; serviceName: string;
}
export interface Availability { available: boolean; startsAt: string; endsAt: string }
export type Operation = "confirm" | "cancel" | "approve" | "reject";

export interface Client {
  doctors(): Promise<Doctor[]>;
  reservations(): Promise<ReservationListItem[]>;
  availability(q: { doctorId: string; serviceId: string; startsAt: string }): Promise<Availability>;
  create(input: { patientId: string; doctorId: string; serviceId: string; startsAt: string }): Promise<Reservation>;
  change(id: string, operation: Operation): Promise<Reservation>;
}

/** Typed fetch client; the API (not the UI) decides authorization and lifecycle (ADR-007). */
export function createClient(token: string, base = "/api"): Client {
  async function call<T>(path: string, init: RequestInit = {}): Promise<T> {
    const response = await fetch(`${base}${path}`, { ...init,
      headers: { Authorization: `Bearer ${token}`, ...(init.body ? { "Content-Type": "application/json" } : {}) } });
    const body: unknown = await response.json().catch(() => null);
    if (!response.ok) {
      const code = (body as { error?: { code?: string } } | null)?.error?.code ?? "INTERNAL_ERROR";
      throw new ApiError(response.status, code);
    }
    return body as T;
  }
  return {
    doctors: () => call("/doctors"),
    reservations: () => call("/reservations"),
    availability: q => call(`/availability?${new URLSearchParams(q)}`),
    create: input => call("/reservations", { method: "POST", body: JSON.stringify(input) }),
    change: (id, operation) => call(`/reservations/${id}/${operation}`, { method: "POST", body: "{}" }),
  };
}
