"use client";

import { ReviewsView } from "@/components/records/reviews-view";

export default function AdminReviewsPage() {
  return (
    <ReviewsView
      admin
      title="Reviews"
      description="Moderate all book reviews"
    />
  );
}
