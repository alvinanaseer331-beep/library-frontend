"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { publishersApi } from "@/lib/api";
import type { Publisher } from "@/lib/types";
import { Card, CardBody } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { EmptyState } from "@/components/ui/empty-state";
import { getErrorMessage } from "@/lib/utils";

export default function PublishersPage() {
  const [items, setItems] = useState<Publisher[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    publishersApi
      .list(1, 200)
      .then((data) => setItems(data.items))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-slate-900">🏢 Publishers</h1>
      <p className="mt-1 text-slate-500">Discover books by publisher</p>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner className="h-10 w-10" />
        </div>
      ) : items.length === 0 ? (
        <EmptyState title="No publishers yet" />
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((pub) => (
            <Link key={pub.id} href={`/books?publisher=${encodeURIComponent(pub.name)}`}>
              <Card className="h-full transition-shadow hover:shadow-md">
                <CardBody>
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">🏢</span>
                    <h2 className="font-semibold text-slate-900">{pub.name}</h2>
                  </div>
                  {pub.address && (
                    <p className="mt-2 text-sm text-slate-500">{pub.address}</p>
                  )}
                  {pub.contact && (
                    <p className="text-sm text-slate-400">{pub.contact}</p>
                  )}
                  <p className="mt-3 text-sm font-medium text-blue-600">
                    View books →
                  </p>
                </CardBody>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
