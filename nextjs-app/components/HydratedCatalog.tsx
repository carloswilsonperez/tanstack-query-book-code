'use client';

import { booksListQueryOptions, type BookSort } from '@library/shared';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useState } from 'react';

export function HydratedCatalog() {
  const [sort, setSort] = useState<BookSort>('title');
  const query = useQuery(booksListQueryOptions({ sort }));

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-2">
          {(['title', 'year'] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setSort(option)}
              className={`rounded-lg px-3 py-1.5 text-sm font-medium capitalize ${
                sort === option
                  ? 'bg-teal-700 text-white'
                  : 'border border-slate-300 bg-white text-slate-700'
              }`}
            >
              Sort by {option}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => query.refetch()}
          className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          {query.isFetching ? 'Refreshing...' : 'Refresh'}
        </button>
      </div>

      {query.isPending ? (
        <p className="text-sm text-slate-600">Loading books...</p>
      ) : query.isError && !query.data ? (
        <p role="alert" className="text-sm text-red-700">
          Start the local Express server (`npm run dev:server`) to load books.
        </p>
      ) : (
        <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {query.data.map((book) => (
            <li
              key={book.id}
              className="rounded-xl border border-slate-200 bg-white p-4"
            >
              <Link
                href={`/books/${book.id}`}
                className="font-semibold text-teal-800 hover:underline"
              >
                {book.title}
              </Link>
              <p className="mt-1 text-xs text-slate-600">
                {book.authorName} · {book.year} · {book.genre}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
