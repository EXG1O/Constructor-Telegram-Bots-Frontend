import { QueryClient } from '@tanstack/react-query';

import settings from 'settings';

import type { Options } from 'api';
import type { QueryKey } from 'api/client/@tanstack/react-query.gen';

declare module '@tanstack/react-query' {
  interface Register {
    queryKey: QueryKey<Options>;
  }
}

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: Infinity,
      refetchOnWindowFocus: false,
    },
  },
});

// Only for the TanStack Query DevTools.
if (settings.DEBUG) {
  (window as any).__TANSTACK_QUERY_CLIENT__ = queryClient;
}
