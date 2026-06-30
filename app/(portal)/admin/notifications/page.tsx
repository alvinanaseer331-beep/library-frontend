"use client";

import { NotificationsView } from "@/components/records/notifications-view";

export default function AdminNotificationsPage() {
  return (
    <NotificationsView
      admin
      title="Notifications"
      description="View and send notifications to users"
    />
  );
}
