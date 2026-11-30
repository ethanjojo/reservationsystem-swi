import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { QueryClientProvider } from "@tanstack/react-query";
import { MemoryRouter } from "react-router";
import { describe, expect, it, vi } from "vitest";
import { AppRoutes, newQueryClient } from "@/App";
import { SessionProvider } from "@/lib/session";
import { ApiError, type Client, type ReservationListItem } from "@/lib/api";

const item = (over: Partial<ReservationListItem> = {}): ReservationListItem => ({
  id: "r1", status: "DRAFT", startsAt: "2030-02-04T08:00:00.000Z", endsAt: "2030-02-04T08:30:00.000Z",
  approvalRequestedAt: null, approvalExpiresAt: null, patientId: "p", doctorId: "d", serviceId: "s",
  patientName: "Jana", doctorName: "MUDr. Novák", serviceName: "Konzultace", ...over });
const fake = (over: Partial<Client> = {}): Client => ({
  doctors: async () => [], reservations: async () => [item()], availability: async () => ({ available: true, startsAt: "", endsAt: "" }),
  create: async () => item(), change: async () => item({ status: "CONFIRMED" }), ...over });
const renderApp = (client: Client, path: string) => render(
  <QueryClientProvider client={newQueryClient()}><SessionProvider client={client}>
    <MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter></SessionProvider></QueryClientProvider>);

describe("UI", () => {
  it("lists reservations with status and offers patient actions for a draft", async () => {
    renderApp(fake(), "/rezervace");
    expect(await screen.findByText("Konzultace")).toBeInTheDocument();
    expect(screen.getByText("Koncept")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Potvrdit rezervaci" })).toBeInTheDocument();
  });
  it("confirms a draft through the API and refreshes", async () => {
    const change = vi.fn(async () => item({ status: "CONFIRMED" }));
    const reservations = vi.fn().mockResolvedValueOnce([item()]).mockResolvedValue([item({ status: "CONFIRMED" })]);
    renderApp(fake({ change, reservations }), "/rezervace");
    await userEvent.click(await screen.findByRole("button", { name: "Potvrdit rezervaci" }));
    await waitFor(() => expect(change).toHaveBeenCalledWith("r1", "confirm"));
    expect(await screen.findByText("Potvrzeno")).toBeInTheDocument();
  });
  it("shows a Czech message for API errors", async () => {
    renderApp(fake({ reservations: async () => { throw new ApiError(401, "UNAUTHORIZED"); } }), "/rezervace");
    expect(await screen.findByText(/Nejste přihlášeni/)).toBeInTheDocument();
  });
  it("doctor sees only the approval queue with approve/reject", async () => {
    sessionStorage.setItem("bookerdoc.role", "doctor");
    renderApp(fake({ reservations: async () => [item({ status: "PENDING_APPROVAL", approvalExpiresAt: "2030-02-05T08:00:00.000Z" }), item({ id: "r2", status: "CONFIRMED" })] }), "/lekar/schvalovani");
    expect(await screen.findByRole("button", { name: "Schválit" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Zamítnout" })).toBeInTheDocument();
    expect(screen.getAllByText("Konzultace")).toHaveLength(1);
    sessionStorage.clear();
  });
});
