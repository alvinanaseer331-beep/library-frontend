"use client";

import { useEffect, useState } from "react";
import { authorsApi } from "@/lib/api";
import type { Author } from "@/lib/types";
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

export default function AdminAuthorsPage() {
  const [items, setItems] = useState<Author[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Author | null>(null);
  const [showForm, setShowForm] = useState(false);
  const { loading: saving, error: saveError, success, executeWithMessage } =
    useApiAction();
  const [form, setForm] = useState({ name: "", bio: "" });

  const load = async () => {
    setLoading(true);
    try {
      const data = await authorsApi.list(page, PAGE_SIZE);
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
    setForm({ name: "", bio: "" });
    setShowForm(true);
  };

  const openEdit = (item: Author) => {
    setEditing(item);
    setForm({ name: item.name, bio: item.bio ?? "" });
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = { name: form.name, bio: form.bio || undefined };
    const result = await executeWithMessage(async () => {
      if (editing) return authorsApi.update(editing.id, payload);
      return authorsApi.create(payload);
    }, editing ? "Author updated" : "Author created");
    if (result) {
      setShowForm(false);
      load();
    }
  };

  const handleDelete = async (item: Author) => {
    if (!confirm(`Delete author "${item.name}"?`)) return;
    const result = await executeWithMessage(
      () => authorsApi.delete(item.id),
      "Author deleted",
    );
    if (result !== null) load();
  };

  return (
    <div>
      <PageHeader
        title="Authors"
        description="Manage book authors"
        action={<Button onClick={openCreate}>Add Author</Button>}
      />
      <StatusMessages error={saveError} success={success} />
      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

      {loading ? (
        <PageLoader />
      ) : items.length === 0 ? (
        <EmptyState title="No authors" action={<Button onClick={openCreate}>Add Author</Button>} />
      ) : (
        <>
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-left text-slate-500">
                    <th className="px-6 py-3 font-medium">Name</th>
                    <th className="px-6 py-3 font-medium">Bio</th>
                    <th className="px-6 py-3 font-medium">Created</th>
                    <th className="px-6 py-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-6 py-4 font-medium">{item.name}</td>
                      <td className="px-6 py-4 max-w-xs truncate">{item.bio ?? "—"}</td>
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

      <Modal open={showForm} onClose={() => setShowForm(false)} title={editing ? "Edit Author" : "Add Author"}>
        <form onSubmit={handleSave} className="space-y-4">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Textarea label="Bio" value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save"}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
