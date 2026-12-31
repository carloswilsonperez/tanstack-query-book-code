import { isServer, QueryClient } from '@tanstack/react-query';
import { libraryQueryClientConfig } from '@library/shared';

export function makeQueryClient(): QueryClient {
  return new QueryClient(libraryQueryClientConfig);
}

let browserQueryClient: QueryClient | undefined;

export function getQueryClient(): QueryClient {
  if (isServer) {
    return makeQueryClient();
  }
  if (!browserQueryClient) {
    browserQueryClient = makeQueryClient();
  }
  return browserQueryClient;
}
