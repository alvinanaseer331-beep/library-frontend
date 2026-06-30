"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { borrowApi } from "@/lib/api";
import type { Borrow } from "@/lib/types";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardBody } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Pagination } from "@/components/ui/pagination";
import { PageLoader } from "@/components/ui/spinner";
import { EmptyState } from "@/components/ui/empty-state";
import { useApiAction } from "@/hooks/use-api-action";
import { StatusMessages } from "@/components/ui/status-messages";
import { formatDate, getErrorMessage, isOverdue } from "@/lib/utils";

const PAGE_SIZE = 10;

export default function MyBooksPage() {
  const [borrows, setBorrows] = useState<Borrow[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { loading: actionLoading, error: actionError, success, executeWithMessage } =
    useApiAction();

  const load = async () => {
    setLoading(true);
    try {
      const data = await borrowApi.myBooks(page, PAGE_SIZE);
      setBorrows(data.items);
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
  }, [page]);

  const handleReturn = async (b: Borrow) => {
    const result = await executeWithMessage(
      () => borrowApi.returnBook(b.id),
      "Book returned successfully",
    );
    if (result) load();
  };

  return (
    <div>
      <PageHeader
        title="My Borrowed Books"
        description="Books you currently have on loan"
      />
      <StatusMessages error={actionError} success={success} />
      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

      {loading ? (
        <PageLoader />
      ) : borrows.length === 0 ? (
        <EmptyState
          title="No active borrows"
          description="Browse the catalog to borrow a book"
          action={
            <Link href="/books">
              <Button>Browse books</Button>
            </Link>
          }
        />
      ) : (
        <>
          <div className="space-y-4">
            {borrows.map((b) => {
              const overdue = b.status === "active" && isOverdue(b.due_date);
              return (
                <Card key={b.id}>
                  <CardBody className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <Link
                          href={`/books/${b.book_id}`}
                          className="font-semibold text-slate-900 hover:text-blue-600"
                        >
                          {b.book_title}
                        </Link>
                        <Badge variant={overdue ? "danger" : "success"}>
                          {overdue ? "Overdue" : "Active"}
                        </Badge>
                      </div>
                      <dl className="mt-2 flex gap-6 text-sm text-slate-600">
                        <div>
                          <span className="text-slate-400">Borrowed: </span>
                          {formatDate(b.borrowed_at)}
                        </div>
                        <div>
                          <span className="text-slate-400">Due: </span>
                          {formatDate(b.due_date)}
                        </div>
                      </dl>
                    </div>
                    <Button onClick={() => handleReturn(b)} disabled={actionLoading}>
                      Return book
                    </Button>
                  </CardBody>
                </Card>
              );
            })}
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
