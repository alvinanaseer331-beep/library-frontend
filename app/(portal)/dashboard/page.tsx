"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { borrowApi, dashboardApi } from "@/lib/api";
import type { Borrow, DashboardStats } from "@/lib/types";
import { formatCurrency, formatDate, isOverdue } from "@/lib/utils";
import { useAuth } from "@/contexts/auth-context";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PageLoader } from "@/components/ui/spinner";
import { Alert } from "@/components/ui/alert";
import { getErrorMessage } from "@/lib/utils";

interface StatCardProps {
  label: string;
  value: string | number;
  href?: string;
  icon: string;
  color: string;
}

function StatCard({ label, value, href, icon, color }: StatCardProps) {
  const content = (
    <Card className="transition-shadow hover:shadow-md">
      <CardBody className="flex items-center gap-4">
        <div
          className={`flex h-12 w-12 items-center justify-center rounded-lg text-2xl ${color}`}
        >
          {icon}
        </div>
        <div>
          <p className="text-2xl font-bold text-slate-900">{value}</p>
          <p className="text-sm text-slate-500">{label}</p>
        </div>
      </CardBody>
    </Card>
  );
  return href ? <Link href={href}>{content}</Link> : content;
}

export default function DashboardPage() {
  const { user, isAdmin } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [recent, setRecent] = useState<Borrow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([dashboardApi.stats(), borrowApi.list(1, 5)])
      .then(([s, b]) => {
        setStats(s);
        setRecent(b.items);
      })
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  return (
    <div>
      <PageHeader
        title={`Welcome, ${user?.full_name || user?.username}`}
        description={
          isAdmin
            ? "Library administration overview"
            : "Your personal library dashboard"
        }
      />

      {error && <Alert variant="error" className="mb-4">{error}</Alert>}

      {stats && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            label="Active Borrows"
            value={stats.active_borrows}
            href="/my-books"
            icon="📚"
            color="bg-blue-100"
          />
          <StatCard
            label="Active Reservations"
            value={stats.active_reservations}
            href="/reservations"
            icon="📌"
            color="bg-amber-100"
          />
          <StatCard
            label="Pending Fines"
            value={stats.unpaid_fines}
            href="/fines"
            icon="💰"
            color="bg-red-100"
          />
          <StatCard
            label="Overdue Books"
            value={stats.overdue_borrows}
            href="/borrow-history"
            icon="⏰"
            color="bg-orange-100"
          />
          <StatCard
            label="Total Books"
            value={stats.total_books}
            href="/books"
            icon="📖"
            color="bg-violet-100"
          />
          <StatCard
            label="Available Books"
            value={stats.available_books}
            href="/books"
            icon="✅"
            color="bg-emerald-100"
          />
          <StatCard
            label="Fine Amount"
            value={formatCurrency(stats.total_fine_amount)}
            href="/fines"
            icon="🧾"
            color="bg-rose-100"
          />
          {isAdmin && (
            <StatCard
              label="Total Users"
              value={stats.total_users}
              href="/admin/users"
              icon="👥"
              color="bg-slate-200"
            />
          )}
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <h2 className="font-semibold">Recent Activity</h2>
          </CardHeader>
          <CardBody className="p-0">
            {recent.length === 0 ? (
              <p className="px-6 py-8 text-center text-sm text-slate-500">
                No recent borrow activity
              </p>
            ) : (
              <ul className="divide-y divide-slate-100">
                {recent.map((b) => {
                  const overdue =
                    b.status === "active" && isOverdue(b.due_date);
                  return (
                    <li
                      key={b.id}
                      className="flex items-center justify-between px-6 py-3 text-sm"
                    >
                      <div>
                        <p className="font-medium text-slate-900">
                          {b.book_title}
                        </p>
                        <p className="text-xs text-slate-400">
                          {isAdmin && `${b.username} · `}
                          Due {formatDate(b.due_date)}
                        </p>
                      </div>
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
                    </li>
                  );
                })}
              </ul>
            )}
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="font-semibold">Quick Actions</h2>
          </CardHeader>
          <CardBody>
            <ul className="space-y-2 text-sm">
              <li>
                <Link href="/books" className="text-blue-600 hover:underline">
                  📚 Browse book catalog
                </Link>
              </li>
              <li>
                <Link href="/my-books" className="text-blue-600 hover:underline">
                  📖 View borrowed books
                </Link>
              </li>
              <li>
                <Link href="/fines" className="text-blue-600 hover:underline">
                  💰 Check fines
                </Link>
              </li>
              <li>
                <Link href="/notifications" className="text-blue-600 hover:underline">
                  🔔 Notifications
                </Link>
              </li>
              {isAdmin && (
                <>
                  <li>
                    <Link href="/admin/books" className="text-blue-600 hover:underline">
                      ➕ Manage books
                    </Link>
                  </li>
                  <li>
                    <Link href="/admin/reports" className="text-blue-600 hover:underline">
                      📈 View reports
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
