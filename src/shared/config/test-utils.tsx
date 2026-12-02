import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type React from 'react';

// 테스트마다 캐시가 섞이지 않도록 새 QueryClient로 감싼다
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
