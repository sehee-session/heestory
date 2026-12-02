import { STORY_ERROR } from '~/entities/story';
import { COMMON_ERROR } from '~/shared/constants';
import type { ErrorInfo } from '../http/error-response.server';
import type { createStoryRepository } from './repository.server';

type StoryRepository = Pick<
  ReturnType<typeof createStoryRepository>,
  'getStoryById'
>;

export const getOwnedStory = async (
  repository: StoryRepository,
  { id, userId }: { id: string; userId: string },
) => {
  const story = await repository.getStoryById(id);

  if (!story) {
    return { ok: false, error: STORY_ERROR.NOT_FOUND as ErrorInfo } as const;
  }

  if (story.user_key !== userId) {
    return { ok: false, error: COMMON_ERROR.FORBIDDEN as ErrorInfo } as const;
  }

  return { ok: true, story } as const;
};
