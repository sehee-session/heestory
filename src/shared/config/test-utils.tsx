import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { cleanup, waitFor } from '@testing-library/react';
import type React from 'react';

export const createQueryWrapper = () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });

  const Wrapper = ({ children }: { children: React.ReactNode }) => (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );

  return { queryClient, Wrapper };
};

export const WARM_UP_TIMEOUT = 30_000;

export const warmUpFirstRender =
  (renderFirst: () => unknown, isReady: () => unknown) => async () => {
    renderFirst();
    await waitFor(isReady, { timeout: WARM_UP_TIMEOUT });
    cleanup();
  };
