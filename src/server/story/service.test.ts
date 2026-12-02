// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';

import type { StoryResponse } from '~/entities/story';
import { getOwnedStory } from './service.server';

const story = { id: 's1', user_key: 'owner' } as StoryResponse;

const repositoryReturning = (result: StoryResponse | undefined) => ({
  getStoryById: vi.fn().mockResolvedValue(result),
});

describe('getOwnedStory', () => {
  it('작성자면 글을 돌려준다', async () => {
    const repository = repositoryReturning(story);

    const result = await getOwnedStory(repository, {
      id: 's1',
      userId: 'owner',
    });

    expect(result).toEqual({ ok: true, story });
    expect(repository.getStoryById).toHaveBeenCalledWith('s1');
  });

  it('글이 없으면 404 에러를 돌려준다', async () => {
    const result = await getOwnedStory(repositoryReturning(undefined), {
      id: 's1',
      userId: 'owner',
    });

    expect(result).toMatchObject({ ok: false, error: { status: 404 } });
  });

  it('작성자가 아니면 403 에러를 돌려준다', async () => {
    const result = await getOwnedStory(repositoryReturning(story), {
      id: 's1',
      userId: 'someone-else',
    });

    expect(result).toMatchObject({ ok: false, error: { status: 403 } });
  });
});
