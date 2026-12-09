// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createSeriesRepository } from '~/server/series/repository.server';
import { createStoryRepository } from '~/server/story/repository.server';
import type { StoryResponse } from '~/entities/story';
import type { AuthUser } from '~/entities/user';
import {
  catchRouteResult,
  createTestContext,
  routeArgs,
  TEST_ENV,
  TEST_USER,
} from '~/server/route-test-utils';

import { loader as storyLoader } from './story';

vi.mock('~/server/story/repository.server', () => ({
  createStoryRepository: vi.fn(),
}));

vi.mock('~/server/series/repository.server', () => ({
  createSeriesRepository: vi.fn(),
}));

const STORY_ID = '5b2c1d4e-8f3a-4b6c-9d7e-1a2b3c4d5e6f';

const storyResponse: StoryResponse = {
  id: STORY_ID,
  thumbnail_url: null,
  title: 'title',
  summary: 'summary',
  content: 'content',
  user_key: TEST_USER.id,
  user_profiles: {
    id: TEST_USER.id,
    username: 'hee',
    avatar_url: null,
    intro: null,
  },
  created_at: '2026-01-01T00:00:00.000Z',
  updated_at: '2026-01-02T00:00:00.000Z',
};

const getStoryById = vi.fn();
const getStoryDetail = vi.fn();
const getSeriesOptions = vi.fn();

const args = ({
  url,
  id = STORY_ID,
  user = null,
}: {
  url: string;
  id?: string;
  user?: AuthUser | null;
}) =>
  routeArgs<never>({
    request: new Request(`https://heestory.test${url}`),
    params: { id },
    context: createTestContext({ user }),
  });

beforeEach(() => {
  getStoryById.mockReset().mockResolvedValue(storyResponse);
  getStoryDetail.mockReset().mockResolvedValue(storyResponse);
  vi.mocked(createStoryRepository).mockReturnValue({
    getStoryById,
    getStoryDetail,
  } as unknown as ReturnType<typeof createStoryRepository>);
  getSeriesOptions.mockReset().mockResolvedValue([]);
  vi.mocked(createSeriesRepository).mockReturnValue({
    getSeriesOptions,
  } as unknown as ReturnType<typeof createSeriesRepository>);
});

describe('story 페이지 loader (/stories/:id)', () => {
  it('글을 조회해 Story 엔티티로 돌려준다 (비로그인도 가능)', async () => {
    const { story, origin } = await storyLoader(
      args({ url: `/stories/${STORY_ID}` }),
    );

    expect(origin).toBe('https://heestory.test');

    expect(getStoryDetail).toHaveBeenCalledWith(STORY_ID);
    expect(createStoryRepository).toHaveBeenCalledWith({
      url: TEST_ENV.SUPABASE_URL,
      apiKey: TEST_ENV.SUPABASE_PUBLISHABLE_KEY,
    });
    expect(story).toMatchObject({
      id: STORY_ID,
      userKey: TEST_USER.id,
      userProfiles: { username: 'hee' },
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
    });
  });

  it('글이 시리즈에 있으면 몇 번째 글인지와 앞뒤 글을 같이 돌려준다', async () => {
    getStoryDetail.mockResolvedValue({
      ...storyResponse,
      series_id: 'series-1',
      series: {
        id: 'series-1',
        title: '회고록',
        thumbnail_url: null,
        storiesCollection: {
          edges: [
            { node: { id: 'story-0', title: '시작하며' } },
            { node: { id: STORY_ID, title: 'title' } },
            { node: { id: 'story-2', title: '배포하기' } },
          ],
        },
      },
    });

    const { story } = await storyLoader(args({ url: `/stories/${STORY_ID}` }));

    expect(story.series).toEqual({
      id: 'series-1',
      title: '회고록',
      thumbnailUrl: null,
      number: 2,
      total: 3,
      prev: { id: 'story-0', title: '시작하며', number: 1 },
      next: { id: 'story-2', title: '배포하기', number: 3 },
    });
  });

  it('글이 시리즈에 없으면 series는 null이다', async () => {
    getStoryDetail.mockResolvedValue({ ...storyResponse, series: null });

    const { story } = await storyLoader(args({ url: `/stories/${STORY_ID}` }));

    expect(story.series).toBeNull();
  });

  it('id가 없으면 400을 throw한다', async () => {
    const result = await catchRouteResult(() =>
      storyLoader(args({ url: '/stories/', id: '' })),
    );

    expect(result).toMatchObject({
      status: 400,
      body: '스토리 ID가 필요합니다.',
    });
  });

  it('id가 UUID 모양이 아니면 조회하지 않고 404를 throw한다', async () => {
    const result = await catchRouteResult(() =>
      storyLoader(args({ url: '/stories/abc', id: 'abc' })),
    );

    expect(result).toMatchObject({
      status: 404,
      body: '스토리를 찾을 수 없습니다.',
    });
    expect(getStoryDetail).not.toHaveBeenCalled();
  });

  it('글이 없으면 404를 throw한다', async () => {
    getStoryDetail.mockResolvedValue(undefined);

    const result = await catchRouteResult(() =>
      storyLoader(args({ url: `/stories/${STORY_ID}` })),
    );

    expect(result).toMatchObject({
      status: 404,
      body: '스토리를 찾을 수 없습니다.',
    });
  });
});
