import {
  infiniteQueryOptions,
  keepPreviousData,
  queryOptions,
  skipToken,
  type QueryClientConfig,
} from '@tanstack/react-query';
import {
  fetchAuthorById,
  fetchBookById,
  fetchBookFeed,
  fetchBookPage,
  fetchBooks,
  fetchExportJob,
  fetchReadingList,
  fetchRecommendations,
} from './api';
import type { BookSort } from './types';

export const MIN_SEARCH_LENGTH = 2;

export function normalizeSearchQuery(raw: string): string {
  return raw.trim().toLowerCase();
}

export const bookKeys = {
  all: ['books'] as const,
  lists: () => [...bookKeys.all, 'list'] as const,
  list: (filters: { readonly sort?: BookSort; readonly q?: string }) =>
    [...bookKeys.lists(), filters] as const,
  details: () => [...bookKeys.all, 'detail'] as const,
  detail: (id: string) => [...bookKeys.details(), id] as const,
  recommendations: (bookId: string) =>
    [...bookKeys.all, 'recommendations', bookId] as const,
};

export const authorKeys = {
  all: ['authors'] as const,
  detail: (id: string) => [...authorKeys.all, 'detail', id] as const,
};

export const bookPageKeys = {
  all: ['book-pages'] as const,
  page: (args: {
    readonly page: number;
    readonly pageSize: number;
    readonly q: string;
  }) => [...bookPageKeys.all, args] as const,
};

export const readingListKeys = {
  all: ['reading-list'] as const,
  forUser: (userId: string) => [...readingListKeys.all, { userId }] as const,
};

export const exportKeys = {
  all: ['exports'] as const,
  detail: (id: string) => [...exportKeys.all, 'detail', id] as const,
};

export function booksListQueryOptions(filters: {
  readonly sort?: BookSort;
  readonly q?: string;
} = {}) {
  return queryOptions({
    queryKey: bookKeys.list(filters),
    queryFn: ({ signal }) => fetchBooks({ ...filters, signal }),
  });
}

export function bookSearchQueryOptions(rawQuery: string) {
  const q = normalizeSearchQuery(rawQuery);
  return queryOptions({
    queryKey: bookKeys.list({ q }),
    queryFn:
      q.length >= MIN_SEARCH_LENGTH
        ? ({ signal }) => fetchBooks({ q, signal })
        : skipToken,
  });
}

export function bookDetailQueryOptions(id: string) {
  return queryOptions({
    queryKey: bookKeys.detail(id),
    queryFn: ({ signal }) => fetchBookById(id, { signal }),
  });
}

export function authorDetailQueryOptions(authorId: string | undefined) {
  return queryOptions({
    queryKey: authorKeys.detail(authorId ?? ''),
    queryFn: authorId
      ? ({ signal }) => fetchAuthorById(authorId, { signal })
      : skipToken,
  });
}

export function recommendationsQueryOptions(bookId: string) {
  return queryOptions({
    queryKey: bookKeys.recommendations(bookId),
    queryFn: ({ signal }) => fetchRecommendations(bookId, { signal }),
  });
}

export function bookPageQueryOptions(args: {
  readonly page: number;
  readonly pageSize: number;
  readonly q: string;
}) {
  return queryOptions({
    queryKey: bookPageKeys.page(args),
    queryFn: ({ signal }) => fetchBookPage(args, { signal }),
    placeholderData: keepPreviousData,
  });
}

export function bookFeedQueryOptions(limit = 6) {
  return infiniteQueryOptions({
    queryKey: ['book-feed', { limit }] as const,
    initialPageParam: null as string | null,
    queryFn: ({ pageParam, signal }) =>
      fetchBookFeed({ cursor: pageParam, limit }, { signal }),
    getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
  });
}

export function readingListQueryOptions(userId = 'alice') {
  return queryOptions({
    queryKey: readingListKeys.forUser(userId),
    queryFn: ({ signal }) => fetchReadingList({ userId, signal }),
  });
}

export function exportJobQueryOptions(jobId: string | null) {
  return queryOptions({
    queryKey: exportKeys.detail(jobId ?? ''),
    queryFn: jobId
      ? ({ signal }) => fetchExportJob(jobId, { signal })
      : skipToken,
    refetchInterval: (query) => {
      const status = query.state.data?.status;
      if (!status || status === 'queued' || status === 'processing') {
        return 1_000;
      }
      return false;
    },
  });
}

export const libraryQueryClientConfig: QueryClientConfig = {
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      gcTime: 5 * 60_000,
      retry: 2,
    },
    mutations: {
      retry: 0,
    },
  },
};
