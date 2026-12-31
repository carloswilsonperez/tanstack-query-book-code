'use client';

import { recommendationsQueryOptions } from '@library/shared';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';

export function RecommendationsList({ bookId }: { readonly bookId: string }) {
  const query = useQuery(recommendationsQueryOptions(bookId));
  if (query.isPending) {
    return <p className="text-sm text-slate-600">Loading recommendations...</p>;
  }
  if (query.isError || !query.data || query.data.length === 0) {
    return <p className="text-sm text-slate-600">No recommendations yet.</p>;
  }
  return (
    <ul className="space-y-2">
      {query.data.map((book) => (
        <li
          key={book.id}
          className="rounded-lg border border-slate-200 bg-white p-3 text-sm"
        >
          <Link
            href={`/books/${book.id}`}
            className="font-medium text-teal-800 hover:underline"
          >
            {book.title}
          </Link>
        </li>
      ))}
    </ul>
  );
}
