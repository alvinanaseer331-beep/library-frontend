"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { borrowApi } from "@/lib/api";
import type { Borrow } from "@/lib/types";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Pagination } from "@/components/ui/pagination";
import { PageLoader } from "@/components/ui/spinner";
import { EmptyState } from "@/components/ui/empty-state";
import { useApiAction } from "@/hooks/use-api-action";
import { StatusMessages } from "@/components/ui/status-messages";
import { formatDate, getErrorMessage, isOverdue } from "@/lib/utils";

const PAGE_SIZE = 10;

interface Props {
  admin?: boolean;
  title: string;
  description: string;
}

export function BorrowsView({ admin = false, title, description }: Props) {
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
      const data = await borrowApi.list(page, PAGE_SIZE);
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
      "Book returned",
    );
    if (result) load();
  };

  const handleDelete = async (b: Borrow) => {
    if (!confirm("Delete this borrow record?")) return;
    const result = await executeWithMessage(
      () => borrowApi.delete(b.id),
      "Record deleted",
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
      ) : borrows.length === 0 ? (
        <EmptyState
          title="No borrow records"
          description="Borrowed books will appear here"
          action={
            <Link href="/books">
              <Button>Browse books</Button>
            </Link>
          }
        />
      ) : (
        <>
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-left text-slate-500">
                    <th className="px-6 py-3 font-medium">Book</th>
                    {admin && <th className="px-6 py-3 font-medium">User</th>}
                    <th className="px-6 py-3 font-medium">Borrowed</th>
                    <th className="px-6 py-3 font-medium">Due</th>
                    <th className="px-6 py-3 font-medium">Returned</th>
                    <th className="px-6 py-3 font-medium">Status</th>
                    <th className="px-6 py-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {borrows.map((b) => {
                    const overdue =
                      b.status === "active" && isOverdue(b.due_date);
                    return (
                      <tr key={b.id}>
                        <td className="px-6 py-4 font-medium">{b.book_title}</td>
                        {admin && <td className="px-6 py-4">{b.username}</td>}
                        <td className="px-6 py-4">{formatDate(b.borrowed_at)}</td>
                        <td className="px-6 py-4">{formatDate(b.due_date)}</td>
                        <td className="px-6 py-4">{formatDate(b.returned_at)}</td>
                        <td className="px-6 py-4">
                          <Badge
                            variant={
                              b.status === "returned"
                                ? "default"
                                : overdue
                                  ? "danger"
                                  : "success"
                            }
                          >
                            {overdue ? "overdue" : b.status}
                          </Badge>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex gap-2">
                            {b.status === "active" && (
                              <Button
                                size="sm"
                                variant="secondary"
                                onClick={() => handleReturn(b)}
                                disabled={actionLoading}
                              >
                                Return
                              </Button>
                            )}
                            {admin && (
                              <Button
                                size="sm"
                                variant="danger"
                                onClick={() => handleDelete(b)}
                              >
                                Delete
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </Card>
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
