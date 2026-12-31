'use client';

import {
  bookSearchQueryOptions,
  MIN_SEARCH_LENGTH,
  normalizeSearchQuery,
} from '@library/shared';
import { useQuery } from '@tanstack/react-query';
import Link from 'next/link';
import { useEffect, useState } from 'react';

export function InteractiveSearch() {
  const [raw, setRaw] = useState('');
  const [debounced, setDebounced] = useState('');

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(raw), 300);
    return () => clearTimeout(timer);
  }, [raw]);

  const normalized = normalizeSearchQuery(debounced);
  const query = useQuery(bookSearchQueryOptions(debounced));

  return (
    <div className="space-y-4">
      <input
        type="search"
        value={raw}
        onChange={(e) => setRaw(e.target.value)}
        placeholder="Type at least 2 characters (e.g., harbor, maps)..."
        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
      />

      {normalized.length < MIN_SEARCH_LENGTH ? (
        <p className="text-sm text-slate-600">
          Enter at least {MIN_SEARCH_LENGTH} characters to search the catalog.
        </p>
      ) : query.isPending ? (
        <p className="text-sm text-slate-600">Searching...</p>
      ) : query.isError ? (
        <p role="alert" className="text-sm text-red-700">
          Search failed. Ensure the local server is running on port 4000.
        </p>
      ) : query.data.length === 0 ? (
        <p className="text-sm text-slate-600">No matching books found.</p>
      ) : (
        <ul className="space-y-2">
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
              <p className="text-xs text-slate-600">{book.authorName}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
