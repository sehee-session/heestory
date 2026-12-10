import { useMutation } from '@tanstack/react-query';
import { USER_TOAST_MESSAGE } from '../constants/user-toast-message';
import type { SignInSchema } from '../model/sign-in-schema';
import { fetcher } from '~/shared/api';
import { API_PATHS } from '~/shared/constants';

export const useSignIn = () =>
  useMutation<{ returnUrl: string }, Error, SignInSchema>({
    meta: {
      toast: {
        loading: USER_TOAST_MESSAGE.SIGN_IN_LOADING,
        success: USER_TOAST_MESSAGE.SIGN_IN_SUCCESS,
      },
    },
    mutationFn: (data) =>
      fetcher.post<{ returnUrl: string }>(API_PATHS.AUTH.SIGN_IN(), data),
  });
