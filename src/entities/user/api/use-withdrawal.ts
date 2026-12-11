import { useMutation } from '@tanstack/react-query';
import { USER_TOAST_MESSAGE } from '../constants/user-toast-message';
import { fetcher } from '~/shared/api';
import { API_PATHS } from '~/shared/constants';

export const useWithdrawal = () =>
  useMutation({
    meta: {
      toast: {
        loading: USER_TOAST_MESSAGE.WITHDRAWAL_LOADING,
        success: USER_TOAST_MESSAGE.WITHDRAWAL_SUCCESS,
      },
    },
    mutationFn: () => fetcher.delete(API_PATHS.AUTH.WITHDRAWAL()),
  });
