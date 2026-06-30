"use client";

import { useEffect, useState } from "react";
import { notificationsApi } from "@/lib/api";
import type { Notification } from "@/lib/types";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardBody } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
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

interface Props {
  admin?: boolean;
  title: string;
  description: string;
}

export function NotificationsView({ admin = false, title, description }: Props) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [unreadOnly, setUnreadOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [createForm, setCreateForm] = useState({ user_id: "", title: "", message: "" });
  const { loading: actionLoading, error: actionError, success, executeWithMessage } =
    useApiAction();

  const load = async () => {
    setLoading(true);
    try {
      const data = await notificationsApi.list({
        page,
        page_size: PAGE_SIZE,
        unread_only: unreadOnly,
      });
      setNotifications(data.items);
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
  }, [page, unreadOnly]);

  const handleMarkRead = async (n: Notification) => {
    if (n.read) return;
    const result = await executeWithMessage(
      () => notificationsApi.markRead(n.id),
      "Marked as read",
    );
    if (result) load();
  };

  const handleDelete = async (n: Notification) => {
    const result = await executeWithMessage(
      () => notificationsApi.delete(n.id),
      "Notification deleted",
    );
    if (result !== null) load();
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await executeWithMessage(
      () =>
        notificationsApi.create({
          user_id: parseInt(createForm.user_id, 10),
          title: createForm.title,
          message: createForm.message,
        }),
      "Notification sent",
    );
    if (result) {
      setShowCreate(false);
      setCreateForm({ user_id: "", title: "", message: "" });
      load();
    }
  };

  return (
    <div>
      <PageHeader
        title={title}
        description={description}
        action={
          admin ? (
            <Button onClick={() => setShowCreate(true)}>Send notification</Button>
          ) : undefined
        }
      />
      <StatusMessages error={actionError} success={success} />

      <div className="mb-4">
        <label className="flex items-center gap-2 text-sm text-slate-600">
          <input
            type="checkbox"
            checked={unreadOnly}
            onChange={(e) => {
              setUnreadOnly(e.target.checked);
              setPage(1);
            }}
            className="rounded border-slate-300"
          />
          Show unread only
        </label>
      </div>

      {error && <p className="mb-4 text-sm text-red-600">{error}</p>}

      {loading ? (
        <PageLoader />
      ) : notifications.length === 0 ? (
        <EmptyState title="No notifications" />
      ) : (
        <>
          <div className="space-y-3">
            {notifications.map((n) => (
              <Card key={n.id} className={n.read ? "opacity-75" : ""}>
                <CardBody className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold text-slate-900">{n.title}</h3>
                      {!n.read && <Badge variant="info">New</Badge>}
                    </div>
                    <p className="mt-1 text-sm text-slate-600">{n.message}</p>
                    <p className="mt-1 text-xs text-slate-400">
                      {formatDateTime(n.created_at)}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    {!n.read && (
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleMarkRead(n)}
                        disabled={actionLoading}
                      >
                        Mark read
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => handleDelete(n)}
                    >
                      Delete
                    </Button>
                  </div>
                </CardBody>
              </Card>
            ))}
          </div>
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
        open={showCreate}
        onClose={() => setShowCreate(false)}
        title="Send Notification"
      >
        <form onSubmit={handleCreate} className="space-y-4">
          <Input
            label="User ID"
            type="number"
            value={createForm.user_id}
            onChange={(e) =>
              setCreateForm({ ...createForm, user_id: e.target.value })
            }
            required
          />
          <Input
            label="Title"
            value={createForm.title}
            onChange={(e) =>
              setCreateForm({ ...createForm, title: e.target.value })
            }
            required
          />
          <Textarea
            label="Message"
            value={createForm.message}
            onChange={(e) =>
              setCreateForm({ ...createForm, message: e.target.value })
            }
            required
          />
          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setShowCreate(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={actionLoading}>
              Send
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
