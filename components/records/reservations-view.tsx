"use client";

import { useEffect, useState } from "react";
import { reservationsApi } from "@/lib/api";
import type { Reservation } from "@/lib/types";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Pagination } from "@/components/ui/pagination";
import { PageLoader } from "@/components/ui/spinner";
import { EmptyState } from "@/components/ui/empty-state";
import { useApiAction } from "@/hooks/use-api-action";
import { StatusMessages } from "@/components/ui/status-messages";
import { formatDateTime, getErrorMessage } from "@/lib/utils";

const PAGE_SIZE = 10;

interface Props {
  admin?: boolean;
  title: string;
  description: string;
}

export function ReservationsView({ admin = false, title, description }: Props) {
  const [reservations, setReservations] = useState<Reservation[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { loading: actionLoading, error: actionError, success, executeWithMessage } =
    useApiAction();

  const load = async () => {
    setLoading(true);
    try {
      const data = await reservationsApi.list(page, PAGE_SIZE);
      setReservations(data.items);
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

  const handleCancel = async (r: Reservation) => {
    const result = await executeWithMessage(
      () => reservationsApi.cancel(r.id),
      "Reservation cancelled",
    );
    if (result !== null) load();
  };

  const statusVariant = (status: string) =>
    status === "active" ? "success" : status === "expired" ? "warning" : "default";

  return (
    <div>
      <PageHeader title={title} description={description} />
      <StatusMessages error={actionError} success={success} />
      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

      {loading ? (
        <PageLoader />
      ) : reservations.length === 0 ? (
        <EmptyState
          title="No reservations"
          description="Reserve books that are currently unavailable"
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
                    <th className="px-6 py-3 font-medium">Reserved</th>
                    <th className="px-6 py-3 font-medium">Expires</th>
                    <th className="px-6 py-3 font-medium">Status</th>
                    <th className="px-6 py-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {reservations.map((r) => (
                    <tr key={r.id}>
                      <td className="px-6 py-4 font-medium">{r.book_title}</td>
                      {admin && <td className="px-6 py-4">{r.username}</td>}
                      <td className="px-6 py-4">{formatDateTime(r.reserved_at)}</td>
                      <td className="px-6 py-4">{formatDateTime(r.expires_at)}</td>
                      <td className="px-6 py-4">
                        <Badge variant={statusVariant(r.status)}>{r.status}</Badge>
                      </td>
                      <td className="px-6 py-4">
                        {r.status === "active" && (
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => handleCancel(r)}
                            disabled={actionLoading}
                          >
                            Cancel
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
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
