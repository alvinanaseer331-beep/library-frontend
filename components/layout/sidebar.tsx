"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/contexts/auth-context";
import { cn } from "@/lib/utils";

interface NavItem {
  href: string;
  label: string;
  icon: string;
}

const mainNav: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: "📊" },
  { href: "/my-books", label: "My Borrowed Books", icon: "📚" },
  { href: "/borrow-history", label: "Borrow History", icon: "📖" },
  { href: "/reservations", label: "My Reservations", icon: "📌" },
  { href: "/fines", label: "My Fines", icon: "💰" },
  { href: "/notifications", label: "Notifications", icon: "🔔" },
  { href: "/my-reviews", label: "My Reviews", icon: "⭐" },
  { href: "/profile", label: "My Profile", icon: "👤" },
  { href: "/settings", label: "Settings", icon: "⚙️" },
];

const adminNav: NavItem[] = [
  { href: "/admin/books", label: "Manage Books", icon: "📚" },
  { href: "/admin/categories", label: "Categories", icon: "📂" },
  { href: "/admin/authors", label: "Authors", icon: "✍️" },
  { href: "/admin/publishers", label: "Publishers", icon: "🏢" },
  { href: "/admin/users", label: "Users", icon: "👥" },
  { href: "/admin/borrows", label: "Borrow Records", icon: "📖" },
  { href: "/admin/reservations", label: "Reservations", icon: "📌" },
  { href: "/admin/fines", label: "Fine Management", icon: "💰" },
  { href: "/admin/reviews", label: "Reviews", icon: "⭐" },
  { href: "/admin/notifications", label: "Notifications", icon: "🔔" },
  { href: "/admin/reports", label: "Reports", icon: "📈" },
];

export function Sidebar() {
  const pathname = usePathname();
  const { user, isAdmin } = useAuth();

  const isActive = (href: string) => pathname === href;

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-slate-200 bg-slate-900">
      <div className="border-b border-slate-800 px-6 py-5">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-2xl">📚</span>
          <div>
            <p className="font-bold text-white">LibraSys</p>
            <p className="text-xs text-slate-400">Library Management</p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 py-4">
        <p className="mb-2 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Dashboard
        </p>
        <ul className="space-y-1">
          {mainNav.map((item) => (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive(item.href)
                    ? "bg-blue-600 text-white"
                    : "text-slate-300 hover:bg-slate-800 hover:text-white",
                )}
              >
                <span>{item.icon}</span>
                {item.label}
              </Link>
            </li>
          ))}
        </ul>

        {isAdmin && (
          <>
            <p className="mb-2 mt-6 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
              Administration
            </p>
            <ul className="space-y-1">
              {adminNav.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={cn(
                      "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                      isActive(item.href)
                        ? "bg-blue-600 text-white"
                        : "text-slate-300 hover:bg-slate-800 hover:text-white",
                    )}
                  >
                    <span>{item.icon}</span>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </nav>

      {user && (
        <div className="border-t border-slate-800 px-6 py-4">
          <p className="truncate text-sm font-medium text-white">
            {user.full_name || user.username}
          </p>
          <p className="truncate text-xs text-slate-400">{user.email}</p>
          <span
            className={cn(
              "mt-1 inline-block rounded-full px-2 py-0.5 text-xs font-medium",
              isAdmin
                ? "bg-amber-400 text-slate-900"
                : "bg-slate-700 text-slate-200",
            )}
          >
            {user.role}
          </span>
        </div>
      )}
    </aside>
  );
}
