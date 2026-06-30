"use client";

import { useEffect, useState } from "react";
import { publishersApi } from "@/lib/api";
import type { Publisher } from "@/lib/types";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { Pagination } from "@/components/ui/pagination";
import { PageLoader } from "@/components/ui/spinner";
import { EmptyState } from "@/components/ui/empty-state";
import { useApiAction } from "@/hooks/use-api-action";
import { StatusMessages } from "@/components/ui/status-messages";
import { formatDateTime, getErrorMessage } from "@/lib/utils";

const PAGE_SIZE = 10;

export default function AdminPublishersPage() {
  const [items, setItems] = useState<Publisher[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<Publisher | null>(null);
  const [showForm, setShowForm] = useState(false);
  const { loading: saving, error: saveError, success, executeWithMessage } =
    useApiAction();
  const [form, setForm] = useState({ name: "", address: "", contact: "" });

  const load = async () => {
    setLoading(true);
    try {
      const data = await publishersApi.list(page, PAGE_SIZE);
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
    setForm({ name: "", address: "", contact: "" });
    setShowForm(true);
  };

  const openEdit = (item: Publisher) => {
    setEditing(item);
    setForm({
      name: item.name,
      address: item.address ?? "",
      contact: item.contact ?? "",
    });
    setShowForm(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: form.name,
      address: form.address || undefined,
      contact: form.contact || undefined,
    };
    const result = await executeWithMessage(async () => {
      if (editing) return publishersApi.update(editing.id, payload);
      return publishersApi.create(payload);
    }, editing ? "Publisher updated" : "Publisher created");
    if (result) {
      setShowForm(false);
      load();
    }
  };

  const handleDelete = async (item: Publisher) => {
    if (!confirm(`Delete publisher "${item.name}"?`)) return;
    const result = await executeWithMessage(
      () => publishersApi.delete(item.id),
      "Publisher deleted",
    );
    if (result !== null) load();
  };

  return (
    <div>
      <PageHeader
        title="Publishers"
        description="Manage book publishers"
        action={<Button onClick={openCreate}>Add Publisher</Button>}
      />
      <StatusMessages error={saveError} success={success} />
      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

      {loading ? (
        <PageLoader />
      ) : items.length === 0 ? (
        <EmptyState title="No publishers" action={<Button onClick={openCreate}>Add Publisher</Button>} />
      ) : (
        <>
          <Card>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-100 text-left text-slate-500">
                    <th className="px-6 py-3 font-medium">Name</th>
                    <th className="px-6 py-3 font-medium">Address</th>
                    <th className="px-6 py-3 font-medium">Contact</th>
                    <th className="px-6 py-3 font-medium">Created</th>
                    <th className="px-6 py-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {items.map((item) => (
                    <tr key={item.id}>
                      <td className="px-6 py-4 font-medium">{item.name}</td>
                      <td className="px-6 py-4">{item.address ?? "—"}</td>
                      <td className="px-6 py-4">{item.contact ?? "—"}</td>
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

      <Modal open={showForm} onClose={() => setShowForm(false)} title={editing ? "Edit Publisher" : "Add Publisher"}>
        <form onSubmit={handleSave} className="space-y-4">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
          <Input label="Address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
          <Input label="Contact" value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} />
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={() => setShowForm(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save"}</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
