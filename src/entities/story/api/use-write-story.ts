import { useMutation } from '@tanstack/react-query';
import type { CreateStorySchema } from '../model/create-story-schema';
import { fetcher } from '~/shared/api';
import { API_PATHS } from '~/shared/constants';

export const useWriteStory = () =>
  useMutation<{ storyId: string }, Error, CreateStorySchema>({
    mutationFn: async (input) =>
      fetcher.post<{ storyId: string }>(API_PATHS.STORY.BASE, input),
  });
