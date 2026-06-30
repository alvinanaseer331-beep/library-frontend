"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { booksApi, borrowApi, reservationsApi, reviewsApi } from "@/lib/api";
import type { Book, Review } from "@/lib/types";
import { useAuth } from "@/contexts/auth-context";
import { Card, CardBody } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Spinner } from "@/components/ui/spinner";
import { Alert } from "@/components/ui/alert";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";
import { useApiAction } from "@/hooks/use-api-action";
import { StatusMessages } from "@/components/ui/status-messages";
import { formatDate, getErrorMessage } from "@/lib/utils";

function StarRating({ rating }: { rating: number }) {
  return (
    <span className="text-amber-500">
      {"★".repeat(rating)}
      {"☆".repeat(5 - rating)}
    </span>
  );
}

export default function BookDetailPage() {
  const params = useParams();
  const router = useRouter();
  const bookId = Number(params.id);
  const { user, isAdmin } = useAuth();

  const [book, setBook] = useState<Book | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const { loading: actionLoading, error: actionError, success, executeWithMessage } =
    useApiAction();

  const [reviewForm, setReviewForm] = useState({ rating: "5", comment: "" });
  const [editingReview, setEditingReview] = useState<Review | null>(null);

  const loadData = async () => {
    setLoading(true);
    try {
      const [bookData, reviewsData] = await Promise.all([
        booksApi.get(bookId),
        reviewsApi.list({ book_id: bookId, page_size: 50 }),
      ]);
      setBook(bookData);
      setReviews(reviewsData.items);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (bookId) loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookId]);

  const requireAuth = () => {
    if (!user) {
      router.push("/login");
      return false;
    }
    return true;
  };

  const handleBorrow = async () => {
    if (!requireAuth()) return;
    const result = await executeWithMessage(
      () => borrowApi.borrow(bookId),
      "Book borrowed successfully",
    );
    if (result) loadData();
  };

  const handleReserve = async () => {
    if (!requireAuth()) return;
    const result = await executeWithMessage(
      () => reservationsApi.create(bookId),
      "Book reserved successfully",
    );
    if (result) loadData();
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!requireAuth()) return;
    const payload = {
      rating: parseInt(reviewForm.rating, 10),
      comment: reviewForm.comment || undefined,
    };
    const result = await executeWithMessage(async () => {
      if (editingReview) return reviewsApi.update(editingReview.id, payload);
      return reviewsApi.create({ book_id: bookId, ...payload });
    }, editingReview ? "Review updated" : "Review submitted");
    if (result) {
      setReviewForm({ rating: "5", comment: "" });
      setEditingReview(null);
      const reviewsData = await reviewsApi.list({ book_id: bookId, page_size: 50 });
      setReviews(reviewsData.items);
    }
  };

  const handleDeleteReview = async (review: Review) => {
    if (!confirm("Delete this review?")) return;
    const result = await executeWithMessage(
      () => reviewsApi.delete(review.id),
      "Review deleted",
    );
    if (result) setReviews((prev) => prev.filter((r) => r.id !== review.id));
  };

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner className="h-10 w-10" />
      </div>
    );
  }

  if (error || !book) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <Alert variant="error">{error ?? "Book not found"}</Alert>
        <Link href="/books" className="mt-4 inline-block text-blue-600">
          ← Back to books
        </Link>
      </div>
    );
  }

  const canBorrow = book.available_copies > 0;
  const avgRating =
    reviews.length > 0
      ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
      : 0;
  const myReview = reviews.find((r) => r.user_id === user?.id);

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      <Link href="/books" className="mb-4 inline-block text-sm text-blue-600 hover:underline">
        ← Back to books
      </Link>

      <StatusMessages error={actionError} success={success} />

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <Card>
            <CardBody>
              <div className="flex flex-col gap-6 sm:flex-row">
                <div className="flex h-56 w-40 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-slate-800 p-4 text-center">
                  <span className="font-semibold text-white">{book.title}</span>
                </div>
                <div className="flex-1">
                  <h1 className="text-2xl font-bold text-slate-900">
                    {book.title}
                  </h1>
                  {book.author_name && (
                    <p className="mt-1 text-slate-500">by {book.author_name}</p>
                  )}
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Badge variant={canBorrow ? "success" : "danger"}>
                      {canBorrow
                        ? `${book.available_copies} available`
                        : "Unavailable"}
                    </Badge>
                    {book.category_name && (
                      <Badge variant="info">{book.category_name}</Badge>
                    )}
                    {book.language && <Badge>{book.language}</Badge>}
                  </div>
                  {reviews.length > 0 && (
                    <p className="mt-3 text-sm">
                      <StarRating rating={Math.round(avgRating)} />{" "}
                      <span className="text-slate-500">
                        {avgRating.toFixed(1)} ({reviews.length} reviews)
                      </span>
                    </p>
                  )}
                  {book.description && (
                    <p className="mt-4 text-slate-600">{book.description}</p>
                  )}
                  <dl className="mt-4 grid gap-2 text-sm sm:grid-cols-2">
                    {book.publisher_name && (
                      <div>
                        <dt className="text-slate-400">Publisher</dt>
                        <dd className="font-medium">{book.publisher_name}</dd>
                      </div>
                    )}
                    {book.isbn && (
                      <div>
                        <dt className="text-slate-400">ISBN</dt>
                        <dd className="font-medium">{book.isbn}</dd>
                      </div>
                    )}
                    {book.published_year && (
                      <div>
                        <dt className="text-slate-400">Year</dt>
                        <dd className="font-medium">{book.published_year}</dd>
                      </div>
                    )}
                    <div>
                      <dt className="text-slate-400">Total copies</dt>
                      <dd className="font-medium">{book.total_copies}</dd>
                    </div>
                  </dl>
                </div>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <h2 className="text-lg font-semibold">
                Reviews ({reviews.length})
              </h2>
              {reviews.length === 0 ? (
                <p className="mt-2 text-sm text-slate-500">
                  No reviews yet. Be the first to review!
                </p>
              ) : (
                <ul className="mt-4 divide-y divide-slate-100">
                  {reviews.map((review) => (
                    <li key={review.id} className="py-4 first:pt-0">
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-medium text-slate-900">
                            {review.username}
                          </p>
                          <StarRating rating={review.rating} />
                          {review.comment && (
                            <p className="mt-1 text-sm text-slate-600">
                              {review.comment}
                            </p>
                          )}
                          <p className="mt-1 text-xs text-slate-400">
                            {formatDate(review.created_at)}
                          </p>
                        </div>
                        {(review.user_id === user?.id || isAdmin) && (
                          <div className="flex gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => {
                                setEditingReview(review);
                                setReviewForm({
                                  rating: String(review.rating),
                                  comment: review.comment ?? "",
                                });
                              }}
                            >
                              Edit
                            </Button>
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => handleDeleteReview(review)}
                            >
                              Delete
                            </Button>
                          </div>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardBody className="space-y-3">
              <h2 className="font-semibold">Actions</h2>
              {canBorrow ? (
                <Button
                  className="w-full"
                  onClick={handleBorrow}
                  disabled={actionLoading}
                >
                  📚 Borrow this book
                </Button>
              ) : (
                <Button
                  className="w-full"
                  variant="accent"
                  onClick={handleReserve}
                  disabled={actionLoading}
                >
                  📌 Reserve this book
                </Button>
              )}
              {!user && (
                <p className="text-center text-xs text-slate-500">
                  You&apos;ll be asked to sign in first.
                </p>
              )}
            </CardBody>
          </Card>

          {user && (!myReview || editingReview) && (
            <Card>
              <CardBody>
                <h2 className="font-semibold">
                  {editingReview ? "Edit your review" : "Write a review"}
                </h2>
                <form onSubmit={handleReviewSubmit} className="mt-3 space-y-3">
                  <Select
                    label="Rating"
                    value={reviewForm.rating}
                    onChange={(e) =>
                      setReviewForm({ ...reviewForm, rating: e.target.value })
                    }
                    options={[1, 2, 3, 4, 5].map((n) => ({
                      value: String(n),
                      label: `${n} star${n > 1 ? "s" : ""}`,
                    }))}
                  />
                  <Textarea
                    label="Comment"
                    value={reviewForm.comment}
                    onChange={(e) =>
                      setReviewForm({ ...reviewForm, comment: e.target.value })
                    }
                  />
                  <div className="flex gap-2">
                    {editingReview && (
                      <Button
                        type="button"
                        variant="secondary"
                        onClick={() => {
                          setEditingReview(null);
                          setReviewForm({ rating: "5", comment: "" });
                        }}
                      >
                        Cancel
                      </Button>
                    )}
                    <Button type="submit" disabled={actionLoading} className="flex-1">
                      {editingReview ? "Update" : "Submit review"}
                    </Button>
                  </div>
                </form>
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
