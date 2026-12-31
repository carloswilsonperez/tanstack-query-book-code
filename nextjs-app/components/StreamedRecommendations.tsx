import { recommendationsQueryOptions } from '@library/shared';
import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { RecommendationsList } from '@/components/RecommendationsList';
import { makeQueryClient } from '@/lib/get-query-client';

export async function StreamedRecommendations({
  bookId,
}: {
  readonly bookId: string;
}) {
  const queryClient = makeQueryClient();
  await queryClient.prefetchQuery(recommendationsQueryOptions(bookId));

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <RecommendationsList bookId={bookId} />
    </HydrationBoundary>
  );
}
