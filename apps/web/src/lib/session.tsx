import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { createClient, type Client } from "./api";

export type Role = "patient" | "doctor";
interface Session { role: Role; setRole(role: Role): void; client: Client; patientId: string }

const env = import.meta.env;
const TOKENS: Record<Role, string> = {
  patient: env.VITE_DEMO_PATIENT_TOKEN ?? "bookerdoc-demo-patient",
  doctor: env.VITE_DEMO_DOCTOR_TOKEN ?? "bookerdoc-demo-doctor",
};
const PATIENT_ID: string = env.VITE_DEMO_PATIENT_ID ?? "00000000-0000-4000-8000-000000000001";
const KEY = "bookerdoc.role";

function initialRole(): Role {
  try { return sessionStorage.getItem(KEY) === "doctor" ? "doctor" : "patient"; } catch { return "patient"; }
}
const SessionContext = createContext<Session | null>(null);

/** Demo-only identity: the role selects a public demo bearer token. Not production authentication. */
export function SessionProvider({ children, client }: { children: ReactNode; client?: Client }) {
  const [role, setRoleState] = useState<Role>(initialRole);
  const value = useMemo<Session>(() => ({
    role, patientId: PATIENT_ID, client: client ?? createClient(TOKENS[role]),
    setRole(next) { try { sessionStorage.setItem(KEY, next); } catch { /* storage unavailable */ } setRoleState(next); },
  }), [role, client]);
  return <SessionContext value={value}>{children}</SessionContext>;
}
export function useSession(): Session {
  const session = useContext(SessionContext);
  if (!session) throw new Error("SessionProvider missing");
  return session;
}
