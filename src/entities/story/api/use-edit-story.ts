import { useMutation } from '@tanstack/react-query';
import type { UpdateStorySchema } from '../model/update-story-schema';
import { fetcher } from '~/shared/api';
import { API_PATHS } from '~/shared/constants';

export const useEditStory = () =>
  useMutation<{ storyId: string }, Error, UpdateStorySchema>({
    mutationFn: async (input: UpdateStorySchema) =>
      fetcher.patch<{ storyId: string }>(
        API_PATHS.STORY.DETAIL(input.id),
        input,
      ),
  });
