"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { reviewsApi } from "@/lib/api";
import type { Review } from "@/lib/types";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardBody } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { PageLoader } from "@/components/ui/spinner";
import { EmptyState } from "@/components/ui/empty-state";
import { useApiAction } from "@/hooks/use-api-action";
import { StatusMessages } from "@/components/ui/status-messages";
import { formatDate, getErrorMessage } from "@/lib/utils";

const PAGE_SIZE = 10;

interface Props {
  admin?: boolean;
  userId?: number;
  title: string;
  description: string;
}

function StarRating({ rating }: { rating: number }) {
  return (
    <span className="text-amber-500">
      {"★".repeat(rating)}
      {"☆".repeat(5 - rating)}
    </span>
  );
}

export function ReviewsView({ admin = false, userId, title, description }: Props) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { loading: actionLoading, error: actionError, success, executeWithMessage } =
    useApiAction();

  const load = async () => {
    setLoading(true);
    try {
      const data = await reviewsApi.list({
        page,
        page_size: PAGE_SIZE,
        user_id: userId,
      });
      setReviews(data.items);
      setTotal(data.total);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, userId]);

  const handleDelete = async (r: Review) => {
    if (!confirm("Delete this review?")) return;
    const result = await executeWithMessage(
      () => reviewsApi.delete(r.id),
      "Review deleted",
    );
    if (result !== null) load();
  };

  return (
    <div>
      <PageHeader title={title} description={description} />
      <StatusMessages error={actionError} success={success} />
      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

      {loading ? (
        <PageLoader />
      ) : reviews.length === 0 ? (
        <EmptyState
          title="No reviews yet"
          description="Reviews you write will appear here"
          action={
            <Link href="/books">
              <Button>Browse books</Button>
            </Link>
          }
        />
      ) : (
        <>
          <div className="space-y-3">
            {reviews.map((r) => (
              <Card key={r.id}>
                <CardBody className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <Link
                      href={`/books/${r.book_id}`}
                      className="font-semibold text-slate-900 hover:text-blue-600"
                    >
                      {r.book_title}
                    </Link>
                    <div className="mt-1">
                      <StarRating rating={r.rating} />
                      {admin && (
                        <span className="ml-2 text-sm text-slate-500">
                          by {r.username}
                        </span>
                      )}
                    </div>
                    {r.comment && (
                      <p className="mt-1 text-sm text-slate-600">{r.comment}</p>
                    )}
                    <p className="mt-1 text-xs text-slate-400">
                      {formatDate(r.created_at)}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Link href={`/books/${r.book_id}`}>
                      <Button size="sm" variant="secondary">
                        View book
                      </Button>
                    </Link>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => handleDelete(r)}
                      disabled={actionLoading}
                    >
                      Delete
                    </Button>
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>
          <div className="mt-6">
            <Pagination
              page={page}
              pageSize={PAGE_SIZE}
              total={total}
              onPageChange={setPage}
            />
          </div>
        </>
      )}
    </div>
  );
}
