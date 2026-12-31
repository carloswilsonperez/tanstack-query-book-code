import type {
  Author,
  Book,
  BookFeedPage,
  BookPage,
  ExportJob,
  ExportStatus,
  ReadingListEntry,
  ReadingStatus,
} from './types';

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function isReadingStatus(value: unknown): value is ReadingStatus {
  return (
    value === 'want-to-read' || value === 'reading' || value === 'finished'
  );
}

export function isExportStatus(value: unknown): value is ExportStatus {
  return (
    value === 'queued' ||
    value === 'processing' ||
    value === 'completed' ||
    value === 'failed'
  );
}

export function isBook(value: unknown): value is Book {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.authorId === 'string' &&
    typeof value.authorName === 'string' &&
    typeof value.year === 'number' &&
    typeof value.genre === 'string' &&
    typeof value.pages === 'number' &&
    typeof value.summary === 'string'
  );
}

export function isBookArray(value: unknown): value is Book[] {
  return Array.isArray(value) && value.every(isBook);
}

export function isAuthor(value: unknown): value is Author {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    typeof value.name === 'string' &&
    typeof value.bio === 'string' &&
    typeof value.country === 'string'
  );
}

export function isReadingListEntry(value: unknown): value is ReadingListEntry {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    typeof value.bookId === 'string' &&
    isReadingStatus(value.status) &&
    typeof value.notes === 'string' &&
    typeof value.updatedAt === 'string'
  );
}

export function isReadingListArray(
  value: unknown
): value is ReadingListEntry[] {
  return Array.isArray(value) && value.every(isReadingListEntry);
}

export function isBookPage(value: unknown): value is BookPage {
  if (!isRecord(value)) return false;
  return (
    isBookArray(value.items) &&
    typeof value.page === 'number' &&
    typeof value.pageSize === 'number' &&
    typeof value.totalItems === 'number' &&
    typeof value.totalPages === 'number'
  );
}

export function isBookFeedPage(value: unknown): value is BookFeedPage {
  if (!isRecord(value)) return false;
  return (
    isBookArray(value.items) &&
    (value.nextCursor === null || typeof value.nextCursor === 'string')
  );
}

export function isExportJob(value: unknown): value is ExportJob {
  if (!isRecord(value)) return false;
  return (
    typeof value.id === 'string' &&
    isExportStatus(value.status) &&
    typeof value.progress === 'number' &&
    (value.downloadUrl === null || typeof value.downloadUrl === 'string') &&
    (value.error === null || typeof value.error === 'string')
  );
}

export function parseWithGuard<T>(
  value: unknown,
  guard: (input: unknown) => input is T,
  label: string
): T {
  if (!guard(value)) {
    throw new Error(`Invalid response shape: expected ${label}.`);
  }
  return value;
}
