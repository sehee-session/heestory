import { useMutation } from '@tanstack/react-query';
import { fetcher } from '~/shared/api/fetcher';
import { API_PATHS } from '~/shared/constants';

export const useDeleteStory = () =>
  useMutation<{ storyId: string }, Error, { id: string }>({
    mutationFn: async ({ id }) =>
      fetcher.delete<{ storyId: string }>(API_PATHS.STORY.BASE, { id }),
  });
