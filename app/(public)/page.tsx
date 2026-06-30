"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  authorsApi,
  booksApi,
  categoriesApi,
  publishersApi,
} from "@/lib/api";
import type { Author, Book, Category, Publisher } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import { BookCard } from "@/components/books/book-card";

export default function HomePage() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [latest, setLatest] = useState<Book[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [publishers, setPublishers] = useState<Publisher[]>([]);
  const [stats, setStats] = useState({
    books: 0,
    categories: 0,
    authors: 0,
    publishers: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      booksApi.list({ page: 1, page_size: 8 }),
      categoriesApi.list(1, 8),
      authorsApi.list(1, 6),
      publishersApi.list(1, 6),
    ])
      .then(([books, cats, auths, pubs]) => {
        setLatest(books.items);
        setCategories(cats.items);
        setAuthors(auths.items);
        setPublishers(pubs.items);
        setStats({
          books: books.total,
          categories: cats.total,
          authors: auths.total,
          publishers: pubs.total,
        });
      })
      .finally(() => setLoading(false));
  }, []);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(`/books?search=${encodeURIComponent(search)}`);
  };

  const featured = latest.filter((b) => b.available_copies > 0).slice(0, 4);

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-slate-900">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-700 via-blue-800 to-slate-900 opacity-90" />
        <div className="relative mx-auto max-w-7xl px-4 py-24 text-center sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl">
            Discover your next great read
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-blue-100">
            Browse thousands of books, borrow with a click, and manage your
            reading—all in one place.
          </p>
          <form
            onSubmit={handleSearch}
            className="mx-auto mt-8 flex max-w-xl gap-2"
          >
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search for books by title..."
              className="flex-1 rounded-lg border-0 px-4 py-3 text-slate-900 shadow-lg focus:outline-none focus:ring-2 focus:ring-amber-400"
            />
            <Button type="submit" variant="accent" size="lg">
              Search
            </Button>
          </form>
        </div>
      </section>

      {loading ? (
        <div className="flex justify-center py-20">
          <Spinner className="h-10 w-10" />
        </div>
      ) : (
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          {/* Statistics */}
          <section className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: "Books", value: stats.books, icon: "📚" },
              { label: "Categories", value: stats.categories, icon: "📂" },
              { label: "Authors", value: stats.authors, icon: "✍️" },
              { label: "Publishers", value: stats.publishers, icon: "🏢" },
            ].map((s) => (
              <div
                key={s.label}
                className="rounded-xl border border-slate-200 bg-white p-6 text-center shadow-sm"
              >
                <div className="text-3xl">{s.icon}</div>
                <div className="mt-2 text-3xl font-bold text-blue-600">
                  {s.value}
                </div>
                <div className="text-sm text-slate-500">{s.label}</div>
              </div>
            ))}
          </section>

          {/* Featured */}
          {featured.length > 0 && (
            <section className="mt-12">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-slate-900">
                  ⭐ Featured Books
                </h2>
                <Link
                  href="/books"
                  className="text-sm font-medium text-blue-600 hover:underline"
                >
                  View all →
                </Link>
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {featured.map((book) => (
                  <BookCard key={book.id} book={book} />
                ))}
              </div>
            </section>
          )}

          {/* Categories */}
          {categories.length > 0 && (
            <section className="mt-12">
              <h2 className="text-2xl font-bold text-slate-900">📂 Categories</h2>
              <div className="mt-6 flex flex-wrap gap-3">
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/books?category=${encodeURIComponent(cat.name)}`}
                    className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm transition-colors hover:border-blue-400 hover:text-blue-600"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Latest */}
          {latest.length > 0 && (
            <section className="mt-12">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-slate-900">
                  🆕 Latest Books
                </h2>
                <Link
                  href="/books"
                  className="text-sm font-medium text-blue-600 hover:underline"
                >
                  View all →
                </Link>
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {latest.slice(0, 8).map((book) => (
                  <BookCard key={book.id} book={book} />
                ))}
              </div>
            </section>
          )}

          {/* Authors & Publishers */}
          <div className="mt-12 grid gap-8 lg:grid-cols-2">
            {authors.length > 0 && (
              <section>
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-slate-900">
                    ✍️ Popular Authors
                  </h2>
                  <Link href="/authors" className="text-sm font-medium text-blue-600 hover:underline">
                    View all →
                  </Link>
                </div>
                <div className="mt-4 space-y-2">
                  {authors.map((a) => (
                    <Link
                      key={a.id}
                      href={`/books?author=${encodeURIComponent(a.name)}`}
                      className="block rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm hover:border-blue-400"
                    >
                      <span className="font-medium text-slate-900">{a.name}</span>
                      {a.bio && (
                        <span className="ml-2 text-slate-500 line-clamp-1">
                          {a.bio}
                        </span>
                      )}
                    </Link>
                  ))}
                </div>
              </section>
            )}

            {publishers.length > 0 && (
              <section>
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-slate-900">
                    🏢 Popular Publishers
                  </h2>
                  <Link href="/publishers" className="text-sm font-medium text-blue-600 hover:underline">
                    View all →
                  </Link>
                </div>
                <div className="mt-4 space-y-2">
                  {publishers.map((p) => (
                    <Link
                      key={p.id}
                      href={`/books?publisher=${encodeURIComponent(p.name)}`}
                      className="block rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm shadow-sm hover:border-blue-400"
                    >
                      <span className="font-medium text-slate-900">{p.name}</span>
                      {p.address && (
                        <span className="ml-2 text-slate-500">{p.address}</span>
                      )}
                    </Link>
                  ))}
                </div>
              </section>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
