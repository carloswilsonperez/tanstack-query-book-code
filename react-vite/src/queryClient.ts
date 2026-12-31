import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query';
import { libraryQueryClientConfig } from '@library/shared';

export const queryClient = new QueryClient({
  ...libraryQueryClientConfig,
  queryCache: new QueryCache({
    onError: (error, query) => {
      if (query.state.data !== undefined) {
        console.warn('Background query refresh failed:', error.message);
      }
    },
  }),
  mutationCache: new MutationCache({
    onError: (error) => {
      console.warn('Mutation failed:', error.message);
    },
  }),
});
