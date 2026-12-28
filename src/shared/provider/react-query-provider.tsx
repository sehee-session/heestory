import {
  MutationCache,
  QueryClient,
  QueryClientProvider,
} from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { ApiError } from '../api/api-error';
import { COMMON_ERROR, PATHS } from '../constants';
import { toast } from '@sehee-design/react';

declare module '@tanstack/react-query' {
  interface Register {
    mutationMeta: {
      toast?: { loading: string; success: string };
    };
  }
}

const toastIds = new WeakMap<object, string>();

const SIGN_IN_TOAST_MS = 10_000;

const showSignInToast = (id?: string) =>
  toast.error(COMMON_ERROR.UNAUTHORIZED.message, {
    id,
    duration: SIGN_IN_TOAST_MS,
    description: (
      <a href={PATHS.AUTH.SIGN_IN} target="_blank" rel="noreferrer">
        새 탭에서 로그인
      </a>
    ),
  });

const queryClient = new QueryClient({
  mutationCache: new MutationCache({
    onMutate: (_variables, mutation) => {
      const message = mutation.meta?.toast?.loading;

      if (message) {
        toastIds.set(mutation, toast.loading(message));
      }
    },
    onSuccess: (_data, _variables, _onMutateResult, mutation) => {
      const message = mutation.meta?.toast?.success;

      if (message) {
        toast.success(message, { id: toastIds.get(mutation) });
      }
    },
    onError: (error, _variables, _onMutateResult, mutation) => {
      const id = toastIds.get(mutation);

      if (error instanceof ApiError && error.status === 401) {
        showSignInToast(id);
        return;
      }

      toast.error(error.message || 'Internal Server Error', { id });
    },
  }),
});

export const ReactQueryProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  return (
    <QueryClientProvider client={queryClient}>
      {children}
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
};
