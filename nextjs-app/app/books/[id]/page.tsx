import { fetchBookById, HttpError } from '@library/shared';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import { QuickReadingStatus } from '@/components/QuickReadingStatus';
import { StreamedRecommendations } from '@/components/StreamedRecommendations';

export const dynamic = 'force-dynamic';

export default async function BookDetailPage({
  params,
}: {
  readonly params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let book;
  try {
    book = await fetchBookById(id);
  } catch (err) {
    if (err instanceof HttpError && err.status === 404) {
      notFound();
    }
    throw err;
  }

  return (
    <div className="space-y-6">
      <article className="rounded-xl border border-slate-200 bg-white p-6">
        <h1 className="text-2xl font-bold text-slate-900">{book.title}</h1>
        <p className="mt-1 text-sm text-slate-600">
          {book.authorName} · {book.year} · {book.genre} · {book.pages} pages
        </p>
        <p className="mt-4 text-sm text-slate-700">{book.summary}</p>
        <div className="mt-5">
          <QuickReadingStatus bookId={book.id} />
        </div>
      </article>

      <section className="space-y-3">
        <h2 className="text-lg font-semibold text-slate-900">
          Recommendations (streamed)
        </h2>
        <Suspense
          fallback={
            <p className="text-sm text-slate-500">
              Streaming recommendations...
            </p>
          }
        >
          <StreamedRecommendations bookId={book.id} />
        </Suspense>
      </section>
    </div>
  );
}
