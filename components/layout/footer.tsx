import Link from "next/link";

export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-slate-900 text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-4 lg:px-8">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-2xl">📚</span>
            <span className="text-lg font-bold text-white">LibraSys</span>
          </div>
          <p className="mt-3 text-sm text-slate-400">
            Your modern library management system. Browse, borrow, and manage
            books with ease.
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">Browse</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/books" className="hover:text-white">Books</Link></li>
            <li><Link href="/categories" className="hover:text-white">Categories</Link></li>
            <li><Link href="/authors" className="hover:text-white">Authors</Link></li>
            <li><Link href="/publishers" className="hover:text-white">Publishers</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">Account</h3>
          <ul className="mt-3 space-y-2 text-sm">
            <li><Link href="/login" className="hover:text-white">Login</Link></li>
            <li><Link href="/register" className="hover:text-white">Register</Link></li>
            <li><Link href="/dashboard" className="hover:text-white">Dashboard</Link></li>
            <li><Link href="/profile" className="hover:text-white">Profile</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">About</h3>
          <p className="mt-3 text-sm text-slate-400">
            Built with Next.js and Tailwind CSS, connected to a FastAPI backend.
          </p>
        </div>
      </div>

      <div className="border-t border-slate-800 py-4">
        <p className="text-center text-xs text-slate-500">
          © {new Date().getFullYear()} LibraSys. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
