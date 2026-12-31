'use client';

import {
  addReadingListEntry,
  readingListKeys,
} from '@library/shared';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

export function QuickReadingStatus({ bookId }: { readonly bookId: string }) {
  const queryClient = useQueryClient();
  const router = useRouter();

  const mutation = useMutation({
    mutationFn: () =>
      addReadingListEntry(
        { bookId, status: 'reading', notes: 'Added from Next.js App Router' },
        { userId: 'alice' }
      ),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: readingListKeys.all });
      router.refresh();
    },
  });

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        onClick={() => mutation.mutate()}
        disabled={mutation.isPending}
        className="rounded-lg bg-teal-700 px-4 py-2 text-sm font-medium text-white hover:bg-teal-800 disabled:opacity-60"
      >
        {mutation.isPending ? 'Saving...' : 'Add to reading list'}
      </button>
      {mutation.isSuccess ? (
        <span className="text-xs font-medium text-emerald-700">
          Saved and synced!
        </span>
      ) : null}
    </div>
  );
}
