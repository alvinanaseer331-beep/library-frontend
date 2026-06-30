import Link from "next/link";
import type { Book } from "@/lib/types";
import { Badge } from "@/components/ui/badge";

const coverColors = [
  "from-blue-500 to-blue-700",
  "from-amber-500 to-orange-600",
  "from-violet-500 to-purple-700",
  "from-emerald-500 to-teal-700",
  "from-rose-500 to-pink-700",
  "from-slate-600 to-slate-800",
];

export function BookCard({ book }: { book: Book }) {
  const color = coverColors[book.id % coverColors.length];
  const available = book.available_copies > 0;

  return (
    <Link
      href={`/books/${book.id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-all hover:-translate-y-1 hover:shadow-md"
    >
      <div
        className={`flex h-40 items-center justify-center bg-gradient-to-br ${color} p-4`}
      >
        <span className="line-clamp-3 text-center text-sm font-semibold text-white">
          {book.title}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-2 font-semibold text-slate-900 group-hover:text-blue-600">
          {book.title}
        </h3>
        {book.author_name && (
          <p className="mt-1 text-sm text-slate-500">by {book.author_name}</p>
        )}
        <div className="mt-2 flex flex-wrap gap-1">
          {book.category_name && (
            <Badge variant="info">{book.category_name}</Badge>
          )}
          {book.published_year && <Badge>{book.published_year}</Badge>}
        </div>
        <div className="mt-auto pt-3">
          <Badge variant={available ? "success" : "danger"}>
            {available ? `${book.available_copies} available` : "Unavailable"}
          </Badge>
        </div>
      </div>
    </Link>
  );
}
