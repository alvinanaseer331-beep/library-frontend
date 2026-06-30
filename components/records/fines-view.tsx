"use client";

import { useEffect, useState } from "react";
import { finesApi } from "@/lib/api";
import type { Fine } from "@/lib/types";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import { Pagination } from "@/components/ui/pagination";
import { PageLoader } from "@/components/ui/spinner";
import { EmptyState } from "@/components/ui/empty-state";
import { useApiAction } from "@/hooks/use-api-action";
import { StatusMessages } from "@/components/ui/status-messages";
import { formatCurrency, formatDateTime, getErrorMessage } from "@/lib/utils";

const PAGE_SIZE = 10;

interface Props {
  admin?: boolean;
  title: string;
  description: string;
}

export function FinesView({ admin = false, title, description }: Props) {
  const [fines, setFines] = useState<Fine[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [paidFilter, setPaidFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { loading: actionLoading, error: actionError, success, executeWithMessage } =
    useApiAction();

  const load = async () => {
    setLoading(true);
    try {
      const data = await finesApi.list({
        page,
        page_size: PAGE_SIZE,
        paid: paidFilter === "" ? undefined : paidFilter === "true",
      });
      setFines(data.items);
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
  }, [page, paidFilter]);

  const handlePay = async (f: Fine) => {
    const result = await executeWithMessage(
      () => finesApi.pay(f.id),
      "Fine paid successfully",
    );
    if (result) load();
  };

  const unpaidTotal = fines
    .filter((f) => !f.paid)
    .reduce((sum, f) => sum + f.amount, 0);

  return (
    <div>
      <PageHeader title={title} description={description} />
      <StatusMessages error={actionError} success={success} />

      <div className="mb-4 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-xs">
          <Select
            label="Filter by status"
            value={paidFilter}
            onChange={(e) => {
              setPaidFilter(e.target.value);
              setPage(1);
            }}
            placeholder="All fines"
            options={[
              { value: "false", label: "Unpaid" },
              { value: "true", label: "Paid" },
            ]}
          />
        </div>
        {unpaidTotal > 0 && (
          <div className="rounded-lg bg-red-50 px-4 py-2 text-sm text-red-700">
            Unpaid on this page:{" "}
            <span className="font-semibold">{formatCurrency(unpaidTotal)}</span>
          </div>
        )}
      </div>

      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

      {loading ? (
        <PageLoader />
      ) : fines.length === 0 ? (
        <EmptyState title="No fines found" description="You have no fines. Keep it up!" />
      ) : (
        <>
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-left text-slate-500">
                    {admin && <th className="px-6 py-3 font-medium">User</th>}
                    <th className="px-6 py-3 font-medium">Amount</th>
                    <th className="px-6 py-3 font-medium">Reason</th>
                    <th className="px-6 py-3 font-medium">Created</th>
                    <th className="px-6 py-3 font-medium">Status</th>
                    <th className="px-6 py-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {fines.map((f) => (
                    <tr key={f.id}>
                      {admin && <td className="px-6 py-4">{f.username}</td>}
                      <td className="px-6 py-4 font-medium">
                        {formatCurrency(f.amount)}
                      </td>
                      <td className="px-6 py-4">{f.reason}</td>
                      <td className="px-6 py-4">{formatDateTime(f.created_at)}</td>
                      <td className="px-6 py-4">
                        <Badge variant={f.paid ? "success" : "danger"}>
                          {f.paid ? "Paid" : "Unpaid"}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        {!f.paid && (
                          <Button
                            size="sm"
                            onClick={() => handlePay(f)}
                            disabled={actionLoading}
                          >
                            Pay fine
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
