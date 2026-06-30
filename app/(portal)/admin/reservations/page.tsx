"use client";

import { ReservationsView } from "@/components/records/reservations-view";

export default function AdminReservationsPage() {
  return (
    <ReservationsView
      admin
      title="Reservations"
      description="All book hold requests"
    />
  );
}
