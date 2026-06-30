"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { categoriesApi } from "@/lib/api";
import type { Category } from "@/lib/types";
import { Card, CardBody } from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { EmptyState } from "@/components/ui/empty-state";
import { getErrorMessage } from "@/lib/utils";

export default function CategoriesPage() {
  const [items, setItems] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    categoriesApi
      .list(1, 200)
      .then((data) => setItems(data.items))
      .catch((err) => setError(getErrorMessage(err)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-slate-900">📂 Categories</h1>
      <p className="mt-1 text-slate-500">Browse books by category</p>

      {error && <p className="mt-4 text-sm text-red-600">{error}</p>}

      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner className="h-10 w-10" />
        </div>
      ) : items.length === 0 ? (
        <EmptyState title="No categories yet" />
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((cat) => (
            <Link key={cat.id} href={`/books?category=${encodeURIComponent(cat.name)}`}>
              <Card className="h-full transition-shadow hover:shadow-md">
                <CardBody>
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">📂</span>
                    <h2 className="font-semibold text-slate-900">{cat.name}</h2>
                  </div>
                  {cat.description && (
                    <p className="mt-2 text-sm text-slate-500 line-clamp-2">
                      {cat.description}
                    </p>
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
