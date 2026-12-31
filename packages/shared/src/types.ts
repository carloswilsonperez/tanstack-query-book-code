export type ReadingStatus = 'want-to-read' | 'reading' | 'finished';
export type ExportStatus = 'queued' | 'processing' | 'completed' | 'failed';
export type BookSort = 'title' | 'year';

export interface Book {
  readonly id: string;
  readonly title: string;
  readonly authorId: string;
  readonly authorName: string;
  readonly year: number;
  readonly genre: string;
  readonly pages: number;
  readonly summary: string;
}

export interface Author {
  readonly id: string;
  readonly name: string;
  readonly bio: string;
  readonly country: string;
}

export interface ReadingListEntry {
  readonly id: string;
  readonly bookId: string;
  readonly status: ReadingStatus;
  readonly notes: string;
  readonly updatedAt: string;
}

export interface BookPage {
  readonly items: readonly Book[];
  readonly page: number;
  readonly pageSize: number;
  readonly totalItems: number;
  readonly totalPages: number;
}

export interface BookFeedPage {
  readonly items: readonly Book[];
  readonly nextCursor: string | null;
}

export interface ExportJob {
  readonly id: string;
  readonly status: ExportStatus;
  readonly progress: number;
  readonly downloadUrl: string | null;
  readonly error: string | null;
}
