"use client";

import { useEffect, useState } from "react";
import { authApi } from "@/lib/api";
import { useAuth } from "@/contexts/auth-context";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useApiAction } from "@/hooks/use-api-action";
import { StatusMessages } from "@/components/ui/status-messages";
import { formatDateTime } from "@/lib/utils";

export default function ProfilePage() {
  const { user, refreshProfile } = useAuth();
  const profileAction = useApiAction();

  const [form, setForm] = useState({
    email: "",
    username: "",
    full_name: "",
  });

  useEffect(() => {
    if (user) {
      setForm({
        email: user.email,
        username: user.username,
        full_name: user.full_name ?? "",
      });
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await profileAction.executeWithMessage(async () => {
      const updated = await authApi.updateProfile({
        email: form.email,
        username: form.username,
        full_name: form.full_name || undefined,
      });
      await refreshProfile();
      return updated;
    }, "Profile updated");
    if (result) {
      setForm({
        email: result.email,
        username: result.username,
        full_name: result.full_name ?? "",
      });
    }
  };

  if (!user) return null;

  return (
    <div>
      <PageHeader title="My Profile" description="Manage your account details" />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card>
          <CardBody className="text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-blue-100 text-3xl font-bold text-blue-700">
              {(user.full_name || user.username).charAt(0).toUpperCase()}
            </div>
            <h2 className="mt-3 text-lg font-semibold text-slate-900">
              {user.full_name || user.username}
            </h2>
            <p className="text-sm text-slate-500">{user.email}</p>
            <div className="mt-3 flex justify-center gap-2">
              <Badge variant={user.role === "admin" ? "purple" : "default"}>
                {user.role}
              </Badge>
              <Badge variant={user.is_active ? "success" : "danger"}>
                {user.is_active ? "Active" : "Inactive"}
              </Badge>
            </div>
            <p className="mt-3 text-xs text-slate-400">
              Member since {formatDateTime(user.created_at)}
            </p>
          </CardBody>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <h2 className="font-semibold">Edit profile</h2>
          </CardHeader>
          <CardBody>
            <StatusMessages
              error={profileAction.error}
              success={profileAction.success}
            />
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Full name"
                value={form.full_name}
                onChange={(e) => setForm({ ...form, full_name: e.target.value })}
              />
              <Input
                label="Email"
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
              <Input
                label="Username"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                required
              />
              <Button type="submit" disabled={profileAction.loading}>
                {profileAction.loading ? "Saving..." : "Save changes"}
              </Button>
            </form>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
