"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { Button } from "@/components/ui/button";

export function Header() {
  const { user, logout } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await logout();
    router.push("/login");
  };

  return (
    <header className="flex h-14 items-center justify-between border-b border-slate-200 bg-white px-6">
      <p className="text-sm text-slate-500">
        Welcome back,{" "}
        <span className="font-medium text-slate-800">
          {user?.full_name || user?.username}
        </span>
      </p>
      <div className="flex items-center gap-2">
        <Link href="/">
          <Button variant="ghost" size="sm">
            View site
          </Button>
        </Link>
        <Button variant="ghost" size="sm" onClick={handleLogout}>
          🚪 Logout
        </Button>
      </div>
    </header>
  );
}
