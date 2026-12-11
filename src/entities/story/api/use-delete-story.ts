import { useMutation } from '@tanstack/react-query';
import { STORY_TOAST_MESSAGE } from '../constants/story-toast-message';
import { fetcher } from '~/shared/api';
import { API_PATHS } from '~/shared/constants';

export const useDeleteStory = () =>
  useMutation<{ storyId: string }, Error, { id: string }>({
    mutationFn: async ({ id }) =>
      fetcher.delete<{ storyId: string }>(API_PATHS.STORY.DETAIL(id)),
    meta: {
      toast: {
        loading: STORY_TOAST_MESSAGE.DELETE_LOADING,
        success: STORY_TOAST_MESSAGE.DELETE_SUCCESS,
      },
    },
  });
