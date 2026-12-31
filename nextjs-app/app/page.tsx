import { booksListQueryOptions } from '@library/shared';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { HydratedCatalog } from '@/components/HydratedCatalog';
import { makeQueryClient } from '@/lib/get-query-client';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const queryClient = makeQueryClient();
  await queryClient.prefetchQuery(booksListQueryOptions({ sort: 'title' }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Catalog</h1>
        <p className="mt-1 text-sm text-slate-600">
          Prefetched on the server with <code>prefetchQuery</code>, hydrated
          into TanStack Query in the browser.
        </p>
      </div>
      <HydrationBoundary state={dehydrate(queryClient)}>
        <HydratedCatalog />
      </HydrationBoundary>
    </div>
  );
}
