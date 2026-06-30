"use client";

import { useEffect, useState } from "react";
import { reportsApi } from "@/lib/api";
import type { Book, Borrow, Fine, User } from "@/lib/types";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/select";
import { PageLoader } from "@/components/ui/spinner";
import { Alert } from "@/components/ui/alert";
import { formatCurrency, formatDate, getErrorMessage } from "@/lib/utils";

type ReportTab = "borrowed" | "overdue" | "fines" | "users" | "books";

export default function AdminReportsPage() {
  const [tab, setTab] = useState<ReportTab>("borrowed");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [paidFilter, setPaidFilter] = useState("");

  const [borrowed, setBorrowed] = useState<Borrow[]>([]);
  const [overdue, setOverdue] = useState<Borrow[]>([]);
  const [fines, setFines] = useState<Fine[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [books, setBooks] = useState<Book[]>([]);

  const loadReport = async (reportTab: ReportTab) => {
    setLoading(true);
    setError(null);
    try {
      switch (reportTab) {
        case "borrowed": {
          const data = await reportsApi.borrowedBooks();
          setBorrowed(data.items);
          break;
        }
        case "overdue": {
          const data = await reportsApi.overdueBooks();
          setOverdue(data.items);
          break;
        }
        case "fines": {
          const data = await reportsApi.fines(
            paidFilter === "" ? undefined : paidFilter === "true",
          );
          setFines(data.items);
          break;
        }
        case "users": {
          const data = await reportsApi.users();
          setUsers(data.items);
          break;
        }
        case "books": {
          const data = await reportsApi.books();
          setBooks(data.items);
          break;
        }
      }
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReport(tab);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab, paidFilter]);

  const tabs: { id: ReportTab; label: string }[] = [
    { id: "borrowed", label: "Borrowed Books" },
    { id: "overdue", label: "Overdue Books" },
    { id: "fines", label: "Fines" },
    { id: "users", label: "Users" },
    { id: "books", label: "Books" },
  ];

  return (
    <div>
      <PageHeader
        title="Reports"
        description="Administrative reports and analytics"
      />

      <div className="mb-6 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <Button
            key={t.id}
            variant={tab === t.id ? "primary" : "secondary"}
            size="sm"
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </Button>
        ))}
      </div>

      {tab === "fines" && (
        <div className="mb-4 max-w-xs">
          <Select
            label="Payment status"
            value={paidFilter}
            onChange={(e) => setPaidFilter(e.target.value)}
            placeholder="All"
            options={[
              { value: "false", label: "Unpaid" },
              { value: "true", label: "Paid" },
            ]}
          />
        </div>
      )}

      {error && <Alert variant="error" className="mb-4">{error}</Alert>}

      {loading ? (
        <PageLoader />
      ) : (
        <Card>
          <CardHeader>
            <h2 className="font-semibold">
              {tabs.find((t) => t.id === tab)?.label}
            </h2>
          </CardHeader>
          <CardBody className="p-0">
            {tab === "borrowed" && (
              <ReportTable
                headers={["Book", "User", "Borrowed", "Due", "Status"]}
                rows={borrowed.map((b) => [
                  b.book_title,
                  b.username,
                  formatDate(b.borrowed_at),
                  formatDate(b.due_date),
                  b.status,
                ])}
                empty="No active borrows"
              />
            )}
            {tab === "overdue" && (
              <ReportTable
                headers={["Book", "User", "Due Date", "Days Overdue"]}
                rows={overdue.map((b) => {
                  const days = Math.ceil(
                    (Date.now() - new Date(b.due_date).getTime()) /
                      (1000 * 60 * 60 * 24),
                  );
                  return [
                    b.book_title,
                    b.username,
                    formatDate(b.due_date),
                    String(days),
                  ];
                })}
                empty="No overdue books"
              />
            )}
            {tab === "fines" && (
              <ReportTable
                headers={["User", "Amount", "Reason", "Status", "Created"]}
                rows={fines.map((f) => [
                  f.username,
                  formatCurrency(f.amount),
                  f.reason,
                  f.paid ? "Paid" : "Unpaid",
                  formatDate(f.created_at),
                ])}
                empty="No fines"
              />
            )}
            {tab === "users" && (
              <ReportTable
                headers={["Username", "Email", "Role", "Status"]}
                rows={users.map((u) => [
                  u.username,
                  u.email,
                  u.role,
                  u.is_active ? "Active" : "Inactive",
                ])}
                empty="No users"
              />
            )}
            {tab === "books" && (
              <ReportTable
                headers={["Title", "Author", "Category", "Available", "Total"]}
                rows={books.map((b) => [
                  b.title,
                  b.author_name ?? "—",
                  b.category_name ?? "—",
                  String(b.available_copies),
                  String(b.total_copies),
                ])}
                empty="No books"
              />
            )}
          </CardBody>
        </Card>
      )}
    </div>
  );
}

function ReportTable({
  headers,
  rows,
  empty,
}: {
  headers: string[];
  rows: string[][];
  empty: string;
}) {
  if (rows.length === 0) {
    return <p className="px-6 py-8 text-center text-sm text-slate-500">{empty}</p>;
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-slate-100 text-left text-slate-500">
            {headers.map((h) => (
              <th key={h} className="px-6 py-3 font-medium">
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j} className="px-6 py-4">
                  {j === row.length - 1 &&
                  ["active", "returned", "Paid", "Unpaid", "admin", "member", "Active", "Inactive"].includes(cell) ? (
                    <Badge
                      variant={
                        cell === "active" || cell === "Paid" || cell === "Active"
                          ? "success"
                          : cell === "Unpaid" || cell === "Inactive"
                            ? "danger"
                            : cell === "admin"
                              ? "purple"
                              : "default"
                      }
                    >
                      {cell}
                    </Badge>
                  ) : (
                    cell
                  )}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
