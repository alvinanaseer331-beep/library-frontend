"use client";

import { ReviewsView } from "@/components/records/reviews-view";
import { useAuth } from "@/contexts/auth-context";
import { PageLoader } from "@/components/ui/spinner";

export default function MyReviewsPage() {
  const { user } = useAuth();
  if (!user) return <PageLoader />;
  return (
    <ReviewsView
      userId={user.id}
      title="My Reviews"
      description="Reviews you've written"
    />
  );
}
