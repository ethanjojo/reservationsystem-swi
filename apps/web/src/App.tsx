import { useState } from "react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Route, Routes } from "react-router";
import { Layout } from "@/components/layout";
import { Home } from "@/pages/home";
import { NewReservation } from "@/pages/new-reservation";
import { Approvals, ReservationDetail, ReservationList } from "@/pages/reservations";
import { SessionProvider } from "@/lib/session";

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="rezervace/nova" element={<NewReservation />} />
        <Route path="rezervace" element={<ReservationList />} />
        <Route path="rezervace/:id" element={<ReservationDetail />} />
        <Route path="lekar/schvalovani" element={<Approvals />} />
        <Route path="*" element={<p className="text-muted-foreground">Stránka nebyla nalezena.</p>} />
      </Route>
    </Routes>
  );
}
export const newQueryClient = () => new QueryClient({ defaultOptions: { queries: { retry: false, refetchOnWindowFocus: false } } });

export function App() {
  const [qc] = useState(newQueryClient);
  return (
    <QueryClientProvider client={qc}>
      <SessionProvider><BrowserRouter><AppRoutes /></BrowserRouter></SessionProvider>
    </QueryClientProvider>
  );
}
