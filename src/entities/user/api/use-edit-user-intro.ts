import { useMutation } from '@tanstack/react-query';
import type { UpdateUserIntroSchema } from '../model/update-user-intro-schema';
import { fetcher } from '~/shared/api';
import { API_PATHS } from '~/shared/constants';

export const useEditUserIntro = () =>
  useMutation({
    mutationFn: async ({ id, intro }: UpdateUserIntroSchema & { id: string }) =>
      fetcher.patch<{ username: string }>(API_PATHS.USER.DETAIL(id), { intro }),
  });
