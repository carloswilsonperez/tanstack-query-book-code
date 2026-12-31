import {
  isAuthor,
  isBook,
  isBookArray,
  isBookFeedPage,
  isBookPage,
  isExportJob,
  isReadingListArray,
  isReadingListEntry,
  parseWithGuard,
} from './guards';
import type {
  Author,
  Book,
  BookFeedPage,
  BookPage,
  BookSort,
  ExportJob,
  ReadingListEntry,
  ReadingStatus,
} from './types';

export const API_BASE_URL =
  (typeof process !== 'undefined' && process.env?.NEXT_PUBLIC_API_URL) ||
  'http://localhost:4000';

export class HttpError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = 'HttpError';
    this.status = status;
  }
}

export interface LabOptions {
  readonly delay?: number;
  readonly fail?: number;
  readonly empty?: boolean;
  readonly flaky?: number;
  readonly userId?: string;
  readonly signal?: AbortSignal;
}

function appendLabParams(params: URLSearchParams, opts?: LabOptions): void {
  if (!opts) return;
  if (opts.delay) params.set('delay', String(opts.delay));
  if (opts.fail) params.set('fail', String(opts.fail));
  if (opts.empty) params.set('empty', 'true');
  if (opts.flaky) params.set('flaky', String(opts.flaky));
}

function buildHeaders(userId?: string, hasBody = false): HeadersInit {
  const headers: Record<string, string> = {};
  if (hasBody) headers['Content-Type'] = 'application/json';
  if (userId) headers['X-Demo-User'] = userId;
  return headers;
}

export async function requestJson<T>(
  path: string,
  guard: (value: unknown) => value is T,
  label: string,
  init?: RequestInit
): Promise<T> {
  const res = await fetch(`${API_BASE_URL}${path}`, init);
  if (!res.ok) {
    throw new HttpError(res.status, `Request failed with HTTP ${res.status}.`);
  }
  const json: unknown = await res.json();
  return parseWithGuard(json, guard, label);
}

export async function fetchBooks(
  options?: LabOptions & { readonly q?: string; readonly sort?: BookSort }
): Promise<Book[]> {
  const params = new URLSearchParams();
  if (options?.q) params.set('q', options.q);
  if (options?.sort) params.set('sort', options.sort);
  appendLabParams(params, options);
  const qs = params.toString();
  return requestJson(
    qs ? `/books?${qs}` : '/books',
    isBookArray,
    'Book[]',
    { signal: options?.signal, headers: buildHeaders(options?.userId) }
  );
}

export async function fetchBookById(
  id: string,
  options?: LabOptions
): Promise<Book> {
  const params = new URLSearchParams();
  appendLabParams(params, options);
  const qs = params.toString();
  return requestJson(
    qs ? `/books/${encodeURIComponent(id)}?${qs}` : `/books/${encodeURIComponent(id)}`,
    isBook,
    'Book',
    { signal: options?.signal, headers: buildHeaders(options?.userId) }
  );
}

export async function fetchAuthorById(
  id: string,
  options?: LabOptions
): Promise<Author> {
  const params = new URLSearchParams();
  appendLabParams(params, options);
  const qs = params.toString();
  return requestJson(
    qs ? `/authors/${encodeURIComponent(id)}?${qs}` : `/authors/${encodeURIComponent(id)}`,
    isAuthor,
    'Author',
    { signal: options?.signal, headers: buildHeaders(options?.userId) }
  );
}

export async function fetchRecommendations(
  bookId: string,
  options?: LabOptions
): Promise<Book[]> {
  const params = new URLSearchParams({ bookId });
  appendLabParams(params, options);
  return requestJson(
    `/recommendations?${params.toString()}`,
    isBookArray,
    'Book[]',
    { signal: options?.signal, headers: buildHeaders(options?.userId) }
  );
}

export async function fetchBookPage(
  args: { readonly page: number; readonly pageSize: number; readonly q?: string },
  options?: LabOptions
): Promise<BookPage> {
  const params = new URLSearchParams({
    page: String(args.page),
    pageSize: String(args.pageSize),
  });
  if (args.q) params.set('q', args.q);
  appendLabParams(params, options);
  return requestJson(
    `/book-pages?${params.toString()}`,
    isBookPage,
    'BookPage',
    { signal: options?.signal, headers: buildHeaders(options?.userId) }
  );
}

export async function fetchBookFeed(
  args: { readonly cursor: string | null; readonly limit: number },
  options?: LabOptions
): Promise<BookFeedPage> {
  const params = new URLSearchParams({ limit: String(args.limit) });
  if (args.cursor) params.set('cursor', args.cursor);
  appendLabParams(params, options);
  return requestJson(
    `/book-feed?${params.toString()}`,
    isBookFeedPage,
    'BookFeedPage',
    { signal: options?.signal, headers: buildHeaders(options?.userId) }
  );
}

export async function fetchReadingList(
  options?: LabOptions
): Promise<ReadingListEntry[]> {
  const params = new URLSearchParams();
  appendLabParams(params, options);
  const qs = params.toString();
  return requestJson(
    qs ? `/reading-list?${qs}` : '/reading-list',
    isReadingListArray,
    'ReadingListEntry[]',
    { signal: options?.signal, headers: buildHeaders(options?.userId) }
  );
}

export async function addReadingListEntry(
  input: {
    readonly bookId: string;
    readonly status: ReadingStatus;
    readonly notes: string;
  },
  options?: LabOptions
): Promise<ReadingListEntry> {
  const params = new URLSearchParams();
  appendLabParams(params, options);
  const qs = params.toString();
  return requestJson(
    qs ? `/reading-list?${qs}` : '/reading-list',
    isReadingListEntry,
    'ReadingListEntry',
    {
      method: 'POST',
      headers: buildHeaders(options?.userId, true),
      body: JSON.stringify(input),
    }
  );
}

export async function updateReadingListEntry(
  id: string,
  patch: { readonly status?: ReadingStatus; readonly notes?: string },
  options?: LabOptions
): Promise<ReadingListEntry> {
  const params = new URLSearchParams();
  appendLabParams(params, options);
  const qs = params.toString();
  return requestJson(
    qs
      ? `/reading-list/${encodeURIComponent(id)}?${qs}`
      : `/reading-list/${encodeURIComponent(id)}`,
    isReadingListEntry,
    'ReadingListEntry',
    {
      method: 'PATCH',
      headers: buildHeaders(options?.userId, true),
      body: JSON.stringify(patch),
    }
  );
}

export async function deleteReadingListEntry(
  id: string,
  options?: LabOptions
): Promise<void> {
  const params = new URLSearchParams();
  appendLabParams(params, options);
  const qs = params.toString();
  const res = await fetch(
    `${API_BASE_URL}${qs ? `/reading-list/${encodeURIComponent(id)}?${qs}` : `/reading-list/${encodeURIComponent(id)}`}`,
    {
      method: 'DELETE',
      headers: buildHeaders(options?.userId),
    }
  );
  if (!res.ok) {
    throw new HttpError(res.status, `Delete failed with HTTP ${res.status}.`);
  }
}

export async function startExportJob(options?: LabOptions): Promise<ExportJob> {
  const params = new URLSearchParams();
  appendLabParams(params, options);
  const qs = params.toString();
  return requestJson(
    qs ? `/exports?${qs}` : '/exports',
    isExportJob,
    'ExportJob',
    {
      method: 'POST',
      headers: buildHeaders(options?.userId),
    }
  );
}

export async function fetchExportJob(
  id: string,
  options?: LabOptions
): Promise<ExportJob> {
  const params = new URLSearchParams();
  appendLabParams(params, options);
  const qs = params.toString();
  return requestJson(
    qs ? `/exports/${encodeURIComponent(id)}?${qs}` : `/exports/${encodeURIComponent(id)}`,
    isExportJob,
    'ExportJob',
    { signal: options?.signal, headers: buildHeaders(options?.userId) }
  );
}
