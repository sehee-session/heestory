import { useMutation } from '@tanstack/react-query';
import { STORY_TOAST_MESSAGE } from '../constants/story-toast-message';
import type { CreateStorySchema } from '../model/create-story-schema';
import { fetcher } from '~/shared/api';
import { API_PATHS } from '~/shared/constants';

export const useWriteStory = () =>
  useMutation<{ storyId: string }, Error, CreateStorySchema>({
    mutationFn: async (input) =>
      fetcher.post<{ storyId: string }>(API_PATHS.STORY.BASE, input),
    meta: {
      toast: {
        loading: STORY_TOAST_MESSAGE.WRITE_LOADING,
        success: STORY_TOAST_MESSAGE.WRITE_SUCCESS,
      },
    },
  });
