import axios from 'axios';
import { API_BASE_URL } from './api';
import { isBookArray, parseWithGuard } from './guards';
import type { Book, BookSort } from './types';

export const libraryAxios = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10_000,
});

export async function fetchBooksWithAxios(options?: {
  readonly q?: string;
  readonly sort?: BookSort;
  readonly signal?: AbortSignal;
}): Promise<Book[]> {
  const response = await libraryAxios.get<unknown>('/books', {
    params: {
      ...(options?.q ? { q: options.q } : {}),
      ...(options?.sort ? { sort: options.sort } : {}),
    },
    signal: options?.signal,
  });
  return parseWithGuard(response.data, isBookArray, 'Book[]');
}
