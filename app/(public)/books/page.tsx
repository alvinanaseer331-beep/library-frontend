"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { booksApi } from "@/lib/api";
import type { Book } from "@/lib/types";
import { Card, CardBody } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Pagination } from "@/components/ui/pagination";
import { Spinner } from "@/components/ui/spinner";
import { EmptyState } from "@/components/ui/empty-state";
import { BookCard } from "@/components/books/book-card";
import { getErrorMessage } from "@/lib/utils";

const PAGE_SIZE = 12;

function BooksContent() {
  const searchParams = useSearchParams();
  const [books, setBooks] = useState<Book[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [filters, setFilters] = useState({
    search: searchParams.get("search") ?? "",
    category: searchParams.get("category") ?? "",
    author: searchParams.get("author") ?? "",
    publisher: searchParams.get("publisher") ?? "",
    language: "",
    available: "",
  });

  const loadBooks = async (targetPage = page, f = filters) => {
    setLoading(true);
    setError(null);
    try {
      const data = await booksApi.list({
        page: targetPage,
        page_size: PAGE_SIZE,
        search: f.search || undefined,
        category: f.category || undefined,
        author: f.author || undefined,
        publisher: f.publisher || undefined,
        language: f.language || undefined,
        available: f.available === "" ? undefined : f.available === "true",
      });
      setBooks(data.items);
      setTotal(data.total);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadBooks(page);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  // React to navbar/home search param changes
  useEffect(() => {
    const next = {
      ...filters,
      search: searchParams.get("search") ?? "",
      category: searchParams.get("category") ?? "",
      author: searchParams.get("author") ?? "",
      publisher: searchParams.get("publisher") ?? "",
    };
    setFilters(next);
    setPage(1);
    loadBooks(1, next);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    loadBooks(1, filters);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-slate-900">Browse Books</h1>
      <p className="mt-1 text-slate-500">
        Find your next read from our catalog
      </p>

      <Card className="my-6">
        <CardBody>
          <form
            onSubmit={handleSearch}
            className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3"
          >
            <Input
              label="Search title"
              value={filters.search}
              onChange={(e) =>
                setFilters({ ...filters, search: e.target.value })
              }
              placeholder="Search books..."
            />
            <Input
              label="Category"
              value={filters.category}
              onChange={(e) =>
                setFilters({ ...filters, category: e.target.value })
              }
            />
            <Input
              label="Author"
              value={filters.author}
              onChange={(e) =>
                setFilters({ ...filters, author: e.target.value })
              }
            />
            <Input
              label="Publisher"
              value={filters.publisher}
              onChange={(e) =>
                setFilters({ ...filters, publisher: e.target.value })
              }
            />
            <Input
              label="Language"
              value={filters.language}
              onChange={(e) =>
                setFilters({ ...filters, language: e.target.value })
              }
            />
            <Select
              label="Availability"
              value={filters.available}
              onChange={(e) =>
                setFilters({ ...filters, available: e.target.value })
              }
              placeholder="All"
              options={[
                { value: "true", label: "Available" },
                { value: "false", label: "Unavailable" },
              ]}
            />
            <div className="flex items-end">
              <Button type="submit">Apply filters</Button>
            </div>
          </form>
        </CardBody>
      </Card>

      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

      {loading ? (
        <div className="flex justify-center py-16">
          <Spinner className="h-10 w-10" />
        </div>
      ) : books.length === 0 ? (
        <EmptyState
          title="No books found"
          description="Try adjusting your search filters"
        />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {books.map((book) => (
              <BookCard key={book.id} book={book} />
            ))}
          </div>
          <div className="mt-8">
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

export default function BooksPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center py-20">
          <Spinner className="h-10 w-10" />
        </div>
      }
    >
      <BooksContent />
    </Suspense>
  );
}
