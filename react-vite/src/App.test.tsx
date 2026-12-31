import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { http, HttpResponse } from 'msw';
import { describe, expect, it } from 'vitest';
import App from './App';
import { server } from './test/msw';

function renderApp() {
  const client = new QueryClient({
    defaultOptions: {
      queries: { retry: false, gcTime: 0 },
      mutations: { retry: false },
    },
  });
  return render(
    <QueryClientProvider client={client}>
      <App />
    </QueryClientProvider>
  );
}

describe('My Reading Library (React + Vite)', () => {
  it('renders catalog books and author details from MSW', async () => {
    renderApp();
    expect(
      await screen.findByRole('button', { name: 'The Saltwater Almanac' })
    ).toBeInTheDocument();
    expect(await screen.findByText(/Clara Vance/i)).toBeInTheDocument();
  });

  it('recovers cleanly after a one-time HTTP 500 error', async () => {
    server.use(
      http.get(
        'http://localhost:4000/book-pages',
        () => HttpResponse.json({ message: 'Boom' }, { status: 500 }),
        { once: true }
      )
    );
    const user = userEvent.setup();
    renderApp();

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Could not load catalog.'
    );
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(
      await screen.findByRole('button', { name: 'The Saltwater Almanac' })
    ).toBeInTheDocument();
  });

  it('rolls back optimistic reading status when PATCH fails', async () => {
    server.use(
      http.patch('http://localhost:4000/reading-list/:id', () =>
        HttpResponse.json({ message: 'Server error' }, { status: 500 })
      )
    );
    const user = userEvent.setup();
    renderApp();

    const btn = await screen.findByRole('button', { name: 'Mark finished' });
    await user.click(btn);

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Could not save reading status. Changes reverted.'
    );
    await waitFor(() => {
      expect(screen.getByText(/Status: reading/i)).toBeInTheDocument();
    });
  });
});
