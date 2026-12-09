import { useMutation } from '@tanstack/react-query';
import type { SignInSchema } from '../model/sign-in-schema';
import { fetcher } from '~/shared/api';
import { API_PATHS } from '~/shared/constants';

export const useSignIn = () =>
  useMutation<{ returnUrl: string }, Error, SignInSchema>({
    mutationFn: (data) =>
      fetcher.post<{ returnUrl: string }>(API_PATHS.AUTH.SIGN_IN(), data),
  });
