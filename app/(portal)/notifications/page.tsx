"use client";

import { NotificationsView } from "@/components/records/notifications-view";
import { useAuth } from "@/contexts/auth-context";

export default function NotificationsPage() {
  const { isAdmin } = useAuth();
  return (
    <NotificationsView
      admin={isAdmin}
      title="Notifications"
      description="Stay updated on your library activity"
    />
  );
}
