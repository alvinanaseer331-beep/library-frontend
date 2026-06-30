"use client";

import { FinesView } from "@/components/records/fines-view";

export default function AdminFinesPage() {
  return (
    <FinesView
      admin
      title="Fine Management"
      description="All fines across the library"
    />
  );
}
