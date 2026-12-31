import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';

export const mockBooks = [
  {
    id: 'book-1',
    title: 'The Saltwater Almanac',
    authorId: 'author-1',
    authorName: 'Clara Vance',
    year: 2024,
    genre: 'Nature',
    pages: 312,
    summary: 'Field notes from coastal tide pools.',
  },
];

export const server = setupServer(
  http.get('http://localhost:4000/book-pages', () =>
    HttpResponse.json({
      items: mockBooks,
      page: 1,
      pageSize: 4,
      totalItems: 1,
      totalPages: 1,
    })
  ),
  http.get('http://localhost:4000/books/:id', () =>
    HttpResponse.json(mockBooks[0])
  ),
  http.get('http://localhost:4000/authors/:id', () =>
    HttpResponse.json({
      id: 'author-1',
      name: 'Clara Vance',
      bio: 'Maritime naturalist.',
      country: 'Canada',
    })
  ),
  http.get('http://localhost:4000/recommendations', () =>
    HttpResponse.json([])
  ),
  http.get('http://localhost:4000/reading-list', () =>
    HttpResponse.json([
      {
        id: 'rl-1',
        bookId: 'book-1',
        status: 'reading',
        notes: '',
        updatedAt: '2026-12-20T10:00:00.000Z',
      },
    ])
  )
);
