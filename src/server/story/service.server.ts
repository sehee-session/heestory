import { STORY_ERROR } from '~/entities/story';
import { COMMON_ERROR } from '~/shared/constants';
import type { ErrorInfo } from '../http/error-response.server';
import type { createStoryRepository } from './repository.server';

type StoryRepository = Pick<
  ReturnType<typeof createStoryRepository>,
  'getStoryById'
>;

// 글이 있고 userId가 작성자일 때만 글을 돌려준다.
// 응답 형태는 호출하는 쪽(resource route / page loader)마다 달라서, 에러는 throw하지 않고 결과로 돌려준다.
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
