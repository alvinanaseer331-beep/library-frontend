"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  authorsApi,
  booksApi,
  categoriesApi,
  publishersApi,
} from "@/lib/api";
import type { Author, Book, Category, Publisher } from "@/lib/types";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Modal } from "@/components/ui/modal";
import { Pagination } from "@/components/ui/pagination";
import { PageLoader } from "@/components/ui/spinner";
import { EmptyState } from "@/components/ui/empty-state";
import { useApiAction } from "@/hooks/use-api-action";
import { StatusMessages } from "@/components/ui/status-messages";
import { getErrorMessage } from "@/lib/utils";

const PAGE_SIZE = 10;

const emptyForm = {
  title: "",
  isbn: "",
  description: "",
  language: "",
  total_copies: "1",
  published_year: "",
  category_id: "",
  author_id: "",
  publisher_id: "",
};

export default function AdminBooksPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [categories, setCategories] = useState<Category[]>([]);
  const [authors, setAuthors] = useState<Author[]>([]);
  const [publishers, setPublishers] = useState<Publisher[]>([]);

  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Book | null>(null);
  const [form, setForm] = useState(emptyForm);
  const { loading: saving, error: saveError, success, executeWithMessage } =
    useApiAction();

  const load = async () => {
    setLoading(true);
    try {
      const data = await booksApi.list({
        page,
        page_size: PAGE_SIZE,
        search: search || undefined,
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
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  useEffect(() => {
    Promise.all([
      categoriesApi.list(1, 200),
      authorsApi.list(1, 200),
      publishersApi.list(1, 200),
    ]).then(([c, a, p]) => {
      setCategories(c.items);
      setAuthors(a.items);
      setPublishers(p.items);
    });
  }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  const openEdit = (book: Book) => {
    setEditing(book);
    setForm({
      title: book.title,
      isbn: book.isbn ?? "",
      description: book.description ?? "",
      language: book.language ?? "",
      total_copies: String(book.total_copies),
      published_year: book.published_year ? String(book.published_year) : "",
      category_id: book.category_id ? String(book.category_id) : "",
      author_id: book.author_id ? String(book.author_id) : "",
      publisher_id: book.publisher_id ? String(book.publisher_id) : "",
    });
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      title: form.title,
      isbn: form.isbn || undefined,
      description: form.description || undefined,
      language: form.language || undefined,
      total_copies: parseInt(form.total_copies, 10) || 1,
      published_year: form.published_year
        ? parseInt(form.published_year, 10)
        : undefined,
      category_id: form.category_id ? parseInt(form.category_id, 10) : undefined,
      author_id: form.author_id ? parseInt(form.author_id, 10) : undefined,
      publisher_id: form.publisher_id
        ? parseInt(form.publisher_id, 10)
        : undefined,
    };
    const result = await executeWithMessage(async () => {
      if (editing) return booksApi.update(editing.id, payload);
      return booksApi.create(payload);
    }, editing ? "Book updated" : "Book created");
    if (result) {
      setShowForm(false);
      load();
    }
  };

  const handleDelete = async (book: Book) => {
    if (!confirm(`Delete "${book.title}"?`)) return;
    const result = await executeWithMessage(
      () => booksApi.delete(book.id),
      "Book deleted",
    );
    if (result !== null) load();
  };

  return (
    <div>
      <PageHeader
        title="Manage Books"
        description="Add, edit, and remove books from the catalog"
        action={<Button onClick={openCreate}>➕ Add Book</Button>}
      />
      <StatusMessages error={saveError} success={success} />

      <form
        onSubmit={(e) => {
          e.preventDefault();
          setPage(1);
          load();
        }}
        className="mb-4 flex max-w-md gap-2"
      >
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by title..."
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none focus:ring-1 focus:ring-blue-500"
        />
        <Button type="submit" variant="secondary">
          Search
        </Button>
      </form>

      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

      {loading ? (
        <PageLoader />
      ) : books.length === 0 ? (
        <EmptyState
          title="No books"
          action={<Button onClick={openCreate}>➕ Add Book</Button>}
        />
      ) : (
        <>
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-left text-slate-500">
                    <th className="px-6 py-3 font-medium">Title</th>
                    <th className="px-6 py-3 font-medium">Author</th>
                    <th className="px-6 py-3 font-medium">Category</th>
                    <th className="px-6 py-3 font-medium">Copies</th>
                    <th className="px-6 py-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {books.map((book) => (
                    <tr key={book.id}>
                      <td className="px-6 py-4 font-medium">
                        <Link
                          href={`/books/${book.id}`}
                          className="hover:text-blue-600"
                        >
                          {book.title}
                        </Link>
                      </td>
                      <td className="px-6 py-4">{book.author_name ?? "—"}</td>
                      <td className="px-6 py-4">{book.category_name ?? "—"}</td>
                      <td className="px-6 py-4">
                        <Badge
                          variant={
                            book.available_copies > 0 ? "success" : "danger"
                          }
                        >
                          {book.available_copies}/{book.total_copies}
                        </Badge>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => openEdit(book)}
                          >
                            ✏️ Edit
                          </Button>
                          <Button
                            size="sm"
                            variant="danger"
                            onClick={() => handleDelete(book)}
                          >
                            Delete
                          </Button>
                        </div>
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

      <Modal
        open={showForm}
        onClose={() => setShowForm(false)}
        title={editing ? "Edit Book" : "Add Book"}
        size="lg"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <Input
            label="Title"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
          />
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="ISBN"
              value={form.isbn}
              onChange={(e) => setForm({ ...form, isbn: e.target.value })}
            />
            <Input
              label="Language"
              value={form.language}
              onChange={(e) => setForm({ ...form, language: e.target.value })}
            />
            <Input
              label="Total copies"
              type="number"
              min={1}
              value={form.total_copies}
              onChange={(e) =>
                setForm({ ...form, total_copies: e.target.value })
              }
            />
            <Input
              label="Published year"
              type="number"
              value={form.published_year}
              onChange={(e) =>
                setForm({ ...form, published_year: e.target.value })
              }
            />
            <Select
              label="Category"
              value={form.category_id}
              onChange={(e) =>
                setForm({ ...form, category_id: e.target.value })
              }
              placeholder="Select category"
              options={categories.map((c) => ({
                value: String(c.id),
                label: c.name,
              }))}
            />
            <Select
              label="Author"
              value={form.author_id}
              onChange={(e) => setForm({ ...form, author_id: e.target.value })}
              placeholder="Select author"
              options={authors.map((a) => ({
                value: String(a.id),
                label: a.name,
              }))}
            />
            <Select
              label="Publisher"
              value={form.publisher_id}
              onChange={(e) =>
                setForm({ ...form, publisher_id: e.target.value })
              }
              placeholder="Select publisher"
              options={publishers.map((p) => ({
                value: String(p.id),
                label: p.name,
              }))}
            />
          </div>
          <Textarea
            label="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
          />
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setShowForm(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
