"use client";

import { BorrowsView } from "@/components/records/borrows-view";

export default function AdminBorrowsPage() {
  return (
    <BorrowsView
      admin
      title="Borrow Records"
      description="All library borrow transactions"
    />
  );
}
