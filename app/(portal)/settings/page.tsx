"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { authApi } from "@/lib/api";
import { useAuth } from "@/contexts/auth-context";
import { PageHeader } from "@/components/ui/page-header";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useApiAction } from "@/hooks/use-api-action";
import { StatusMessages } from "@/components/ui/status-messages";

export default function SettingsPage() {
  const { logout } = useAuth();
  const router = useRouter();
  const passwordAction = useApiAction();

  const [form, setForm] = useState({
    current_password: "",
    new_password: "",
    confirm_password: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.new_password !== form.confirm_password) {
      passwordAction.setError("New passwords do not match");
      return;
    }
    const result = await passwordAction.executeWithMessage(
      () =>
        authApi.changePassword({
          current_password: form.current_password,
          new_password: form.new_password,
        }),
      "Password changed successfully",
    );
    if (result) {
      setForm({ current_password: "", new_password: "", confirm_password: "" });
    }
  };

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <div>
      <PageHeader
        title="Settings"
        description="Manage your password and session"
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <h2 className="font-semibold">⚙️ Change Password</h2>
          </CardHeader>
          <CardBody>
            <StatusMessages
              error={passwordAction.error}
              success={passwordAction.success}
            />
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Current password"
                type="password"
                value={form.current_password}
                onChange={(e) =>
                  setForm({ ...form, current_password: e.target.value })
                }
                required
              />
              <Input
                label="New password"
                type="password"
                value={form.new_password}
                onChange={(e) =>
                  setForm({ ...form, new_password: e.target.value })
                }
                required
                minLength={6}
              />
              <Input
                label="Confirm new password"
                type="password"
                value={form.confirm_password}
                onChange={(e) =>
                  setForm({ ...form, confirm_password: e.target.value })
                }
                required
              />
              <Button type="submit" disabled={passwordAction.loading}>
                {passwordAction.loading ? "Updating..." : "Change password"}
              </Button>
            </form>
          </CardBody>
        </Card>

        <Card>
          <CardHeader>
            <h2 className="font-semibold">🚪 Session</h2>
          </CardHeader>
          <CardBody>
            <p className="text-sm text-slate-600">
              Sign out of your account on this device.
            </p>
            <Button variant="danger" className="mt-4" onClick={handleLogout}>
              Logout
            </Button>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
