import crypto from 'node:crypto';
import express from 'express';

const PORT = Number(process.env.PORT ?? 4000);

const AUTHORS = [
  {
    id: 'author-1',
    name: 'Clara Vance',
    bio: 'Maritime naturalist and essayist covering coastal ecosystems.',
    country: 'Canada',
  },
  {
    id: 'author-2',
    name: 'Owen Reyes',
    bio: 'Novelist writing quiet mysteries set in harbor towns.',
    country: 'United States',
  },
  {
    id: 'author-3',
    name: 'Nadia Okafor',
    bio: 'Urban historian exploring maps, transit lines, and neighborhoods.',
    country: 'United Kingdom',
  },
  {
    id: 'author-4',
    name: 'Kenji Takahashi',
    bio: 'Systems engineer and author of essays on resilient software.',
    country: 'Japan',
  },
  {
    id: 'author-5',
    name: 'Sofia Lindqvist',
    bio: 'Botanical illustrator and chronicler of northern forests.',
    country: 'Sweden',
  },
  {
    id: 'author-6',
    name: 'Mateo Herrera',
    bio: 'Science writer specializing in acoustics and astronomy.',
    country: 'Chile',
  },
];

const SEED_BOOKS = [
  {
    id: 'book-1',
    title: 'The Saltwater Almanac',
    authorId: 'author-1',
    authorName: 'Clara Vance',
    year: 2024,
    genre: 'Nature',
    pages: 312,
    summary: 'Field notes from coastal tide pools across four seasons.',
  },
  {
    id: 'book-2',
    title: 'Glass Harbor',
    authorId: 'author-2',
    authorName: 'Owen Reyes',
    year: 2022,
    genre: 'Fiction',
    pages: 268,
    summary: 'A shipwright returns home to trace a missing maritime map.',
  },
  {
    id: 'book-3',
    title: 'Maps of Quiet Cities',
    authorId: 'author-3',
    authorName: 'Nadia Okafor',
    year: 2025,
    genre: 'Essays',
    pages: 224,
    summary: 'Walkable sketches of alleys, libraries, and transit lines.',
  },
  {
    id: 'book-4',
    title: 'Signals in the Fog',
    authorId: 'author-4',
    authorName: 'Kenji Takahashi',
    year: 2023,
    genre: 'Technology',
    pages: 290,
    summary: 'Lessons from distributed systems that fail gracefully.',
  },
  {
    id: 'book-5',
    title: 'Pine & Lichen',
    authorId: 'author-5',
    authorName: 'Sofia Lindqvist',
    year: 2021,
    genre: 'Nature',
    pages: 196,
    summary: 'An illustrated diary of boreal mosses and winter trails.',
  },
  {
    id: 'book-6',
    title: 'Observatory Nights',
    authorId: 'author-6',
    authorName: 'Mateo Herrera',
    year: 2024,
    genre: 'Science',
    pages: 340,
    summary: 'Stories from high-altitude telescopes in the Atacama desert.',
  },
  {
    id: 'book-7',
    title: 'Low Tide Letters',
    authorId: 'author-1',
    authorName: 'Clara Vance',
    year: 2020,
    genre: 'Nature',
    pages: 248,
    summary: 'Correspondence between two lighthouse keepers studying currents.',
  },
  {
    id: 'book-8',
    title: 'The Ferryman’s Ledger',
    authorId: 'author-2',
    authorName: 'Owen Reyes',
    year: 2025,
    genre: 'Fiction',
    pages: 304,
    summary: 'An archivist decodes a century-old harbor logbook.',
  },
  {
    id: 'book-9',
    title: 'Subway Geometry',
    authorId: 'author-3',
    authorName: 'Nadia Okafor',
    year: 2022,
    genre: 'Essays',
    pages: 210,
    summary: 'How transit diagrams reshape the way citizens picture space.',
  },
  {
    id: 'book-10',
    title: 'Queues & Backpressure',
    authorId: 'author-4',
    authorName: 'Kenji Takahashi',
    year: 2026,
    genre: 'Technology',
    pages: 318,
    summary: 'Practical patterns for asynchronous workloads under load.',
  },
  {
    id: 'book-11',
    title: 'Birchwater',
    authorId: 'author-5',
    authorName: 'Sofia Lindqvist',
    year: 2023,
    genre: 'Nature',
    pages: 230,
    summary: 'Tracking spring thaw across Nordic river valleys.',
  },
  {
    id: 'book-12',
    title: 'Echoes of Glass',
    authorId: 'author-6',
    authorName: 'Mateo Herrera',
    year: 2021,
    genre: 'Science',
    pages: 276,
    summary: 'How concert halls and canyons sculpt sound waves.',
  },
];

let readingListsByUser = new Map();
let exportJobs = new Map();
let flakyCounters = new Map();

function resetState() {
  readingListsByUser = new Map([
    [
      'alice',
      [
        {
          id: 'rl-1',
          bookId: 'book-1',
          status: 'reading',
          notes: 'Halfway through the autumn tide chapter.',
          updatedAt: '2026-12-20T10:00:00.000Z',
        },
      ],
    ],
    [
      'bob',
      [
        {
          id: 'rl-2',
          bookId: 'book-4',
          status: 'want-to-read',
          notes: 'Recommended by the platform team.',
          updatedAt: '2026-12-22T14:30:00.000Z',
        },
      ],
    ],
  ]);
  exportJobs = new Map();
  flakyCounters = new Map();
}

resetState();

const app = express();
app.use(express.json());

app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader(
    'Access-Control-Allow-Methods',
    'GET, POST, PATCH, DELETE, OPTIONS'
  );
  res.setHeader(
    'Access-Control-Allow-Headers',
    'Content-Type, X-Demo-User, Idempotency-Key'
  );
  if (req.method === 'OPTIONS') {
    res.sendStatus(204);
    return;
  }

  const start = Date.now();
  const stamp = new Date().toISOString().slice(11, 19);
  let finished = false;

  res.on('finish', () => {
    finished = true;
    const ms = Date.now() - start;
    console.log(`[${stamp}] ${req.method} ${req.originalUrl} -> ${res.statusCode} (${ms}ms)`);
  });

  req.on('close', () => {
    if (!finished) {
      const ms = Date.now() - start;
      console.log(`[${stamp}] ${req.method} ${req.originalUrl} -> ABORTED (${ms}ms)`);
    }
  });

  next();
});

app.use(async (req, res, next) => {
  if (req.path === '/__lab/reset') {
    next();
    return;
  }

  const delay = Number(req.query.delay ?? 0);
  if (Number.isFinite(delay) && delay > 0) {
    await new Promise((resolve) => setTimeout(resolve, delay));
  }

  const flakyLimit = Number(req.query.flaky ?? 0);
  if (Number.isFinite(flakyLimit) && flakyLimit > 0) {
    const key = `${req.method}:${req.path}`;
    const count = flakyCounters.get(key) ?? 0;
    flakyCounters.set(key, count + 1);
    if (count < flakyLimit) {
      res.status(503).json({ message: 'Simulated flaky server failure.' });
      return;
    }
  }

  if (req.query.fail) {
    const status = Number(req.query.fail) || 500;
    res.status(status).json({ message: `Simulated HTTP ${status} error.` });
    return;
  }

  next();
});

app.post('/__lab/reset', (_req, res) => {
  resetState();
  res.json({ ok: true });
});

app.get('/books', (req, res) => {
  if (req.query.empty === 'true') {
    res.json([]);
    return;
  }
  const q = String(req.query.q ?? '').trim().toLowerCase();
  const sort = String(req.query.sort ?? 'title');
  let items = [...SEED_BOOKS];
  if (q) {
    items = items.filter(
      (b) =>
        b.title.toLowerCase().includes(q) ||
        b.authorName.toLowerCase().includes(q) ||
        b.genre.toLowerCase().includes(q)
    );
  }
  items.sort((a, b) =>
    sort === 'year' ? b.year - a.year : a.title.localeCompare(b.title)
  );
  res.json(items);
});

app.get('/books/:id', (req, res) => {
  const book = SEED_BOOKS.find((b) => b.id === req.params.id);
  if (!book) {
    res.status(404).json({ message: 'Book not found.' });
    return;
  }
  res.json(book);
});

app.get('/authors/:id', (req, res) => {
  const author = AUTHORS.find((a) => a.id === req.params.id);
  if (!author) {
    res.status(404).json({ message: 'Author not found.' });
    return;
  }
  res.json(author);
});

app.get('/recommendations', (req, res) => {
  const bookId = String(req.query.bookId ?? '');
  const current = SEED_BOOKS.find((b) => b.id === bookId);
  const recs = SEED_BOOKS.filter(
    (b) => b.id !== bookId && (!current || b.genre === current.genre)
  ).slice(0, 3);
  res.json(recs);
});

app.get('/book-pages', (req, res) => {
  const q = String(req.query.q ?? '').trim().toLowerCase();
  const pageSize = Math.max(1, Math.min(20, Number(req.query.pageSize ?? 4)));
  const filtered = q
    ? SEED_BOOKS.filter(
        (b) =>
          b.title.toLowerCase().includes(q) ||
          b.authorName.toLowerCase().includes(q)
      )
    : SEED_BOOKS;
  const totalItems = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const page = Math.max(1, Math.min(totalPages, Number(req.query.page ?? 1)));
  const start = (page - 1) * pageSize;

  res.json({
    items: filtered.slice(start, start + pageSize),
    page,
    pageSize,
    totalItems,
    totalPages,
  });
});

app.get('/book-feed', (req, res) => {
  const limit = Math.max(1, Math.min(12, Number(req.query.limit ?? 4)));
  const cursor = req.query.cursor ? Number(req.query.cursor) : 0;
  const start = Number.isFinite(cursor) && cursor >= 0 ? cursor : 0;
  const items = SEED_BOOKS.slice(start, start + limit);
  const nextIndex = start + items.length;
  res.json({
    items,
    nextCursor: nextIndex < SEED_BOOKS.length ? String(nextIndex) : null,
  });
});

function getUserList(req) {
  const userId = String(req.header('X-Demo-User') ?? 'alice');
  if (!readingListsByUser.has(userId)) {
    readingListsByUser.set(userId, []);
  }
  return readingListsByUser.get(userId);
}

app.get('/reading-list', (req, res) => {
  res.json(getUserList(req));
});

app.post('/reading-list', (req, res) => {
  const list = getUserList(req);
  const { bookId, status = 'want-to-read', notes = '' } = req.body ?? {};
  if (!bookId || !SEED_BOOKS.some((b) => b.id === bookId)) {
    res.status(400).json({ message: 'Valid bookId is required.' });
    return;
  }
  const entry = {
    id: `rl-${crypto.randomUUID().slice(0, 8)}`,
    bookId,
    status,
    notes: String(notes),
    updatedAt: new Date().toISOString(),
  };
  list.unshift(entry);
  res.status(201).json(entry);
});

app.patch('/reading-list/:id', (req, res) => {
  const list = getUserList(req);
  const entry = list.find((item) => item.id === req.params.id);
  if (!entry) {
    res.status(404).json({ message: 'Reading list entry not found.' });
    return;
  }
  if (req.body?.status) entry.status = req.body.status;
  if (typeof req.body?.notes === 'string') entry.notes = req.body.notes;
  entry.updatedAt = new Date().toISOString();
  res.json(entry);
});

app.delete('/reading-list/:id', (req, res) => {
  const list = getUserList(req);
  const index = list.findIndex((item) => item.id === req.params.id);
  if (index === -1) {
    res.status(404).json({ message: 'Reading list entry not found.' });
    return;
  }
  list.splice(index, 1);
  res.sendStatus(204);
});

app.post('/exports', (_req, res) => {
  const id = `exp-${crypto.randomUUID().slice(0, 8)}`;
  const job = {
    id,
    status: 'queued',
    progress: 10,
    downloadUrl: null,
    error: null,
    polls: 0,
  };
  exportJobs.set(id, job);
  const { polls: _polls, ...dto } = job;
  res.status(201).json(dto);
});

app.get('/exports/:id', (req, res) => {
  const job = exportJobs.get(req.params.id);
  if (!job) {
    res.status(404).json({ message: 'Export job not found.' });
    return;
  }
  job.polls += 1;
  if (job.polls === 1) {
    job.status = 'processing';
    job.progress = 55;
  } else if (job.polls >= 2) {
    job.status = 'completed';
    job.progress = 100;
    job.downloadUrl = `http://localhost:${PORT}/exports/${job.id}/download`;
  }
  const { polls: _polls, ...dto } = job;
  res.json(dto);
});

app.listen(PORT, () => {
  console.log(`My Reading Library teaching server listening on http://localhost:${PORT}`);
});
