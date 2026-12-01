// C04 quality measurement (see docs/c04/quality-measurement.md). Run: npm run measure:c04
// Concern: consistency under concurrent booking. Two criteria per round of N parallel Confirm requests for overlapping slots of one doctor:
//  SAFETY (asserted): never more than one 200, and the number of CONFIRMED rows in PostgreSQL equals the number of 200 responses.
//  CONTRACT (measured and reported, not asserted): exactly one 200 and N-1 409 RESERVATION_CONFLICT (no 500 under contention).
import { randomUUID } from "node:crypto";
import { PrismaPg } from "@prisma/adapter-pg";
import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { PrismaClient } from "../src/generated/prisma/client.js";
import { createApp } from "../src/app.js";

const connectionString = process.env.TEST_DATABASE_URL;
if (!connectionString || new URL(connectionString).pathname !== "/bookerdoc_test") throw new Error("Use npm test");
const CONCURRENT = 10, ROUNDS = 20; // 10 parallel requests x 20 rounds (distinct Mondays) = 200 contested confirms
const db = new PrismaClient({ adapter: new PrismaPg({ connectionString }) });
const [patientId, doctorId, serviceId] = [randomUUID(), randomUUID(), randomUUID()];
const instant = new Date("2030-01-01T00:00:00Z");
const failures = new Map<string, number>(); // failure types the application itself logged (C10 ops log)
const logger = { error: (line: string) => { const k = String(JSON.parse(line).failureType); failures.set(k, (failures.get(k) ?? 0) + 1); } };
const app = createApp({ db, now: () => instant, logger, actors: new Map([["patient", { role: "patient" as const, id: patientId }]]) });
const post = (path: string, body = {}) => request(app).post(path).set("Authorization", "Bearer patient").send(body);

beforeAll(async () => {
  await db.user.create({ data: { id: patientId, name: "Patient", email: `${patientId}@example.test` } });
  await db.doctor.create({ data: { id: doctorId, name: "Doctor" } });
  await db.service.create({ data: { id: serviceId, doctorId, name: "Consultation", durationMinutes: 30 } });
  await db.workingWindow.create({ data: { doctorId, weekday: 1, startMinute: 480, endMinute: 960 } });
});
afterAll(async () => {
  try { await db.$transaction([
    db.reservation.deleteMany({ where: { patientId } }), db.workingWindow.deleteMany({ where: { doctorId } }),
    db.service.deleteMany({ where: { doctorId } }), db.doctor.deleteMany({ where: { id: doctorId } }),
    db.user.deleteMany({ where: { id: patientId } }),
  ]); } finally { await db.$disconnect(); }
});

describe("C04 quality: consistency under concurrent booking (REQ-04, BR-02)", () => {
  it(`${CONCURRENT} parallel overlapping confirms x ${ROUNDS} rounds: no double booking (safety); response contract reported`, async () => {
    let safetyViolations = 0, contractViolations = 0, winners = 0, conflicts = 0;
    const outcomes = new Map<string, number>();
    for (let round = 0; round < ROUNDS; round++) {
      const day = new Date(Date.UTC(2030, 1, 4 + 7 * round)).toISOString().slice(0, 10); // Mondays
      // starts alternate 09:00 / 09:15 (15-minute grid, 30-minute service), so every pair of candidates overlaps
      const offset = new Intl.DateTimeFormat("en", { timeZone: "Europe/Prague", timeZoneName: "longOffset" })
        .formatToParts(new Date(`${day}T12:00:00Z`)).find(p => p.type === "timeZoneName")!.value.replace("GMT", ""); // +01:00 / +02:00
      const drafts = await Promise.all(Array.from({ length: CONCURRENT }, (_, i) =>
        post("/reservations", { patientId, doctorId, serviceId, startsAt: `${day}T09:${i % 2 ? "15" : "00"}:00${offset}` })));
      const ids = drafts.map(r => { expect(r.status).toBe(201); return r.body.id as string; });
      const responses = await Promise.all(ids.map(id => post(`/reservations/${id}/confirm`)));
      const ok = responses.filter(r => r.status === 200).length;
      const conflict = responses.filter(r => r.status === 409 && r.body.error?.code === "RESERVATION_CONFLICT").length;
      const confirmedInDb = await db.reservation.count({ where: { id: { in: ids }, status: "CONFIRMED" } });
      for (const r of responses) { const k = `${r.status} ${r.body?.error?.code ?? "-"}`; outcomes.set(k, (outcomes.get(k) ?? 0) + 1); }
      winners += ok; conflicts += conflict;
      if (ok > 1 || confirmedInDb !== ok) safetyViolations++;
      if (ok !== 1 || conflict !== CONCURRENT - 1 || confirmedInDb !== 1) contractViolations++;
    }
    console.log(`outcomes: ${[...outcomes].map(([k, n]) => `${k} x${n}`).join(", ")}`);
    console.log(`logged failure types: ${[...failures].map(([k, n]) => `${k} x${n}`).join(", ") || "none"}`);
    console.log(`C04 measurement: rounds=${ROUNDS} concurrent=${CONCURRENT} winners=${winners} conflicts=${conflicts} safetyViolations=${safetyViolations} contractViolations=${contractViolations}`);
    expect(safetyViolations).toBe(0);
  }, 120_000);
});
