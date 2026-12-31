import {
  addReadingListEntry,
  authorDetailQueryOptions,
  bookDetailQueryOptions,
  bookPageQueryOptions,
  deleteReadingListEntry,
  exportJobQueryOptions,
  readingListKeys,
  readingListQueryOptions,
  recommendationsQueryOptions,
  startExportJob,
  updateReadingListEntry,
  type ReadingListEntry,
  type ReadingStatus,
} from '@library/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { useDebouncedValue } from './hooks/useDebouncedValue';

export function LibraryShell() {
  const queryClient = useQueryClient();
  const [userId, setUserId] = useState<'alice' | 'bob'>('alice');
  const [rawSearch, setRawSearch] = useState('');
  const [page, setPage] = useState(1);
  const [selectedBookId, setSelectedBookId] = useState<string>('book-1');
  const [exportJobId, setExportJobId] = useState<string | null>(null);
  const [optimisticError, setOptimisticError] = useState<string | null>(null);

  const q = useDebouncedValue(rawSearch.trim(), 300);

  const pageQuery = useQuery(bookPageQueryOptions({ page, pageSize: 4, q }));
  const detailQuery = useQuery(bookDetailQueryOptions(selectedBookId));
  const authorQuery = useQuery(
    authorDetailQueryOptions(detailQuery.data?.authorId)
  );
  const recsQuery = useQuery(recommendationsQueryOptions(selectedBookId));
  const readingListQuery = useQuery(readingListQueryOptions(userId));
  const exportQuery = useQuery(exportJobQueryOptions(exportJobId));

  const addMutation = useMutation({
    mutationFn: (bookId: string) =>
      addReadingListEntry(
        { bookId, status: 'want-to-read', notes: '' },
        { userId }
      ),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: readingListKeys.forUser(userId),
      }),
  });

  const markFinishedMutation = useMutation({
    mutationKey: ['mark-finished', userId],
    mutationFn: (entry: ReadingListEntry) =>
      updateReadingListEntry(
        entry.id,
        { status: entry.status === 'finished' ? 'reading' : 'finished' },
        { userId }
      ),
    onMutate: async (entry) => {
      setOptimisticError(null);
      const key = readingListKeys.forUser(userId);
      await queryClient.cancelQueries({ queryKey: key });
      const previous = queryClient.getQueryData<ReadingListEntry[]>(key);
      const nextStatus: ReadingStatus =
        entry.status === 'finished' ? 'reading' : 'finished';
      queryClient.setQueryData<ReadingListEntry[]>(key, (old) =>
        (old ?? []).map((item) =>
          item.id === entry.id ? { ...item, status: nextStatus } : item
        )
      );
      return { previous };
    },
    onError: (_err, _entry, context) => {
      if (context?.previous) {
        queryClient.setQueryData(
          readingListKeys.forUser(userId),
          context.previous
        );
      }
      setOptimisticError('Could not save reading status. Changes reverted.');
    },
    onSettled: () => {
      if (
        queryClient.isMutating({ mutationKey: ['mark-finished', userId] }) === 1
      ) {
        queryClient.invalidateQueries({
          queryKey: readingListKeys.forUser(userId),
        });
      }
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => deleteReadingListEntry(id, { userId }),
    onSuccess: () =>
      queryClient.invalidateQueries({
        queryKey: readingListKeys.forUser(userId),
      }),
  });

  const exportMutation = useMutation({
    mutationFn: () => startExportJob({ userId }),
    onSuccess: (job) => setExportJobId(job.id),
  });

  function handleUserSwitch(nextUser: 'alice' | 'bob') {
    queryClient.clear();
    setExportJobId(null);
    setOptimisticError(null);
    setUserId(nextUser);
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 p-6">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            My Reading Library
          </h1>
          <p className="text-sm text-slate-600">
            React 19 + Vite 6 + TanStack Query 5.91.0
          </p>
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className="text-slate-600">Demo user:</span>
          {(['alice', 'bob'] as const).map((u) => (
            <button
              key={u}
              type="button"
              onClick={() => handleUserSwitch(u)}
              className={`rounded-lg px-3 py-1.5 font-medium capitalize ${
                userId === u
                  ? 'bg-teal-700 text-white'
                  : 'border border-slate-300 bg-white text-slate-700'
              }`}
            >
              {u}
            </button>
          ))}
        </div>
      </header>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="space-y-4 lg:col-span-2">
          <div className="flex items-center gap-3">
            <label htmlFor="catalog-search" className="sr-only">
              Search books
            </label>
            <input
              id="catalog-search"
              type="search"
              value={rawSearch}
              onChange={(e) => {
                setRawSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search titles or authors..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
            />
            {pageQuery.isFetching ? (
              <span className="text-xs text-teal-700">Updating...</span>
            ) : null}
          </div>

          {pageQuery.isPending ? (
            <p aria-busy="true" className="text-sm text-slate-600">
              Loading catalog...
            </p>
          ) : pageQuery.isError && !pageQuery.data ? (
            <div
              role="alert"
              className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-800"
            >
              <p>Could not load catalog.</p>
              <button
                type="button"
                onClick={() => pageQuery.refetch()}
                className="mt-2 rounded bg-red-700 px-3 py-1 text-xs text-white"
              >
                Try again
              </button>
            </div>
          ) : (
            <>
              <ul
                className={`space-y-2 ${
                  pageQuery.isPlaceholderData ? 'opacity-60' : ''
                }`}
              >
                {pageQuery.data.items.map((book) => (
                  <li
                    key={book.id}
                    className="flex items-center justify-between rounded-xl border border-slate-200 bg-white p-4"
                  >
                    <div>
                      <button
                        type="button"
                        onClick={() => setSelectedBookId(book.id)}
                        className="text-left font-semibold text-teal-800 hover:underline"
                      >
                        {book.title}
                      </button>
                      <p className="text-xs text-slate-600">
                        {book.authorName} · {book.year} · {book.genre}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => addMutation.mutate(book.id)}
                      className="rounded-lg border border-teal-700 px-2.5 py-1 text-xs font-medium text-teal-800 hover:bg-teal-50"
                    >
                      + Reading list
                    </button>
                  </li>
                ))}
              </ul>

              <div className="flex items-center justify-between text-sm">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="rounded border border-slate-300 bg-white px-3 py-1 disabled:opacity-40"
                >
                  Previous
                </button>
                <span className="text-slate-600">
                  Page {pageQuery.data.page} of {pageQuery.data.totalPages}
                  {pageQuery.isPlaceholderData ? ' (loading...)' : ''}
                </span>
                <button
                  type="button"
                  disabled={
                    pageQuery.isPlaceholderData ||
                    page >= pageQuery.data.totalPages
                  }
                  onClick={() => setPage((p) => p + 1)}
                  className="rounded border border-slate-300 bg-white px-3 py-1 disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </>
          )}

          {detailQuery.data ? (
            <article className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="text-lg font-bold text-slate-900">
                {detailQuery.data.title}
              </h2>
              <p className="mt-1 text-sm text-slate-600">
                {detailQuery.data.summary}
              </p>
              {authorQuery.data ? (
                <p className="mt-2 text-xs text-slate-500">
                  Author: <strong>{authorQuery.data.name}</strong> (
                  {authorQuery.data.country}) — {authorQuery.data.bio}
                </p>
              ) : null}
              {recsQuery.data && recsQuery.data.length > 0 ? (
                <div className="mt-3 text-xs text-slate-600">
                  Similar books:{' '}
                  {recsQuery.data.map((r) => r.title).join(', ')}
                </div>
              ) : null}
            </article>
          ) : null}
        </section>

        <aside className="space-y-4">
          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="text-base font-semibold text-slate-900">
              Reading List ({userId})
            </h2>
            {optimisticError ? (
              <p role="alert" className="mt-2 text-xs text-red-700">
                {optimisticError}
              </p>
            ) : null}
            {readingListQuery.isPending ? (
              <p className="mt-2 text-xs text-slate-500">Loading list...</p>
            ) : (
              <ul className="mt-3 space-y-2">
                {(readingListQuery.data ?? []).map((entry) => (
                  <li
                    key={entry.id}
                    className="rounded-lg border border-slate-200 p-3 text-xs"
                  >
                    <p className="font-mono font-semibold text-slate-800">
                      {entry.bookId}
                    </p>
                    <p className="capitalize text-slate-600">
                      Status: {entry.status}
                    </p>
                    <div className="mt-2 flex gap-2">
                      <button
                        type="button"
                        onClick={() => markFinishedMutation.mutate(entry)}
                        className="rounded bg-teal-700 px-2 py-1 text-white"
                      >
                        {entry.status === 'finished'
                          ? 'Mark reading'
                          : 'Mark finished'}
                      </button>
                      <button
                        type="button"
                        onClick={() => deleteMutation.mutate(entry.id)}
                        className="rounded border border-red-300 px-2 py-1 text-red-700"
                      >
                        Remove
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="text-base font-semibold text-slate-900">
              Export Reading List
            </h2>
            <button
              type="button"
              onClick={() => exportMutation.mutate()}
              disabled={exportMutation.isPending}
              className="mt-3 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-medium text-white disabled:opacity-50"
            >
              {exportMutation.isPending ? 'Starting...' : 'Start export'}
            </button>
            {exportQuery.data ? (
              <p className="mt-2 text-xs text-slate-700">
                Job {exportQuery.data.id}:{' '}
                <strong>{exportQuery.data.status}</strong> (
                {exportQuery.data.progress}%)
              </p>
            ) : null}
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function App() {
  return <LibraryShell />;
}
