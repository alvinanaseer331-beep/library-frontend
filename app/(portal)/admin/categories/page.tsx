"use client";

import { useEffect, useState } from "react";
import { categoriesApi } from "@/lib/api";
import type { Category } from "@/lib/types";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Modal } from "@/components/ui/modal";
import { Pagination } from "@/components/ui/pagination";
import { PageLoader } from "@/components/ui/spinner";
import { EmptyState } from "@/components/ui/empty-state";
import { useApiAction } from "@/hooks/use-api-action";
import { StatusMessages } from "@/components/ui/status-messages";
import { formatDateTime, getErrorMessage } from "@/lib/utils";

const PAGE_SIZE = 10;

export default function AdminCategoriesPage() {
  const [items, setItems] = useState<Category[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Category | null>(null);
  const [showForm, setShowForm] = useState(false);
  const { loading: saving, error: saveError, success, executeWithMessage } =
    useApiAction();
  const [form, setForm] = useState({ name: "", description: "" });

  const load = async () => {
    setLoading(true);
    try {
      const data = await categoriesApi.list(page, PAGE_SIZE);
      setItems(data.items);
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

  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", description: "" });
    setShowForm(true);
  };

  const openEdit = (item: Category) => {
    setEditing(item);
    setForm({ name: item.name, description: item.description ?? "" });
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: form.name,
      description: form.description || undefined,
    };
    const result = await executeWithMessage(async () => {
      if (editing) return categoriesApi.update(editing.id, payload);
      return categoriesApi.create(payload);
    }, editing ? "Category updated" : "Category created");
    if (result) {
      setShowForm(false);
      load();
    }
  };

  const handleDelete = async (item: Category) => {
    if (!confirm(`Delete category "${item.name}"?`)) return;
    const result = await executeWithMessage(
      () => categoriesApi.delete(item.id),
      "Category deleted",
    );
    if (result !== null) load();
  };

  return (
    <div>
      <PageHeader
        title="Categories"
        description="Manage book categories"
        action={<Button onClick={openCreate}>Add Category</Button>}
      />
      <StatusMessages error={saveError} success={success} />
      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

      {loading ? (
        <PageLoader />
      ) : items.length === 0 ? (
        <EmptyState title="No categories" action={<Button onClick={openCreate}>Add Category</Button>} />
      ) : (
        <>
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-left text-slate-500">
                    <th className="px-6 py-3 font-medium">Name</th>
                    <th className="px-6 py-3 font-medium">Description</th>
                    <th className="px-6 py-3 font-medium">Created</th>
                    <th className="px-6 py-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-6 py-4 font-medium">{item.name}</td>
                      <td className="px-6 py-4">{item.description ?? "—"}</td>
                      <td className="px-6 py-4">{formatDateTime(item.created_at)}</td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <Button size="sm" variant="secondary" onClick={() => openEdit(item)}>Edit</Button>
                          <Button size="sm" variant="danger" onClick={() => handleDelete(item)}>Delete</Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
          <div className="mt-6">
            <Pagination page={page} pageSize={PAGE_SIZE} total={total} onPageChange={setPage} />
          </div>
        </>
      )}

      <Modal open={showForm} onClose={() => setShowForm(false)} title={editing ? "Edit Category" : "Add Category"}>
        <form onSubmit={handleSave} className="space-y-4">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Textarea label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save"}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
