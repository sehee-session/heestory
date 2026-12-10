import { useMutation } from '@tanstack/react-query';
import { USER_TOAST_MESSAGE } from '../constants/user-toast-message';
import type { UpdateUserIntroSchema } from '../model/update-user-intro-schema';
import { fetcher } from '~/shared/api';
import { API_PATHS } from '~/shared/constants';

export const useEditUserIntro = () =>
  useMutation({
    meta: {
      toast: {
        loading: USER_TOAST_MESSAGE.EDIT_LOADING,
        success: USER_TOAST_MESSAGE.EDIT_SUCCESS,
      },
    },
    mutationFn: async ({ id, intro }: UpdateUserIntroSchema & { id: string }) =>
      fetcher.patch<{ username: string }>(API_PATHS.USER.DETAIL(id), { intro }),
  });
