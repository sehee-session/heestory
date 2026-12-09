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

import { loader as writeStoryLoader } from './write-story';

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
const SERIES_OPTIONS = [
  { id: 'series-1', title: '회고록' },
  { id: 'series-2', title: 'vitest 공부' },
];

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

describe('write-story 페이지 loader (/stories/new)', () => {
  it('로그인 사용자를 돌려준다', async () => {
    await expect(
      writeStoryLoader(args({ url: '/stories/new', user: TEST_USER })),
    ).resolves.toEqual({ user: TEST_USER, series: [] });
  });

  it('비로그인이면 로그인 페이지로 보낸다', async () => {
    const result = await catchRouteResult(() =>
      writeStoryLoader(args({ url: '/stories/new' })),
    );

    expect(result.status).toBe(302);
    expect(result.headers.get('Location')).toBe(
      '/sign-in?returnTo=%2Fstories%2Fnew',
    );
  });

  it('내 시리즈 목록(id·제목)을 공개 키로 조회해 같이 돌려준다', async () => {
    getSeriesOptions.mockResolvedValue(SERIES_OPTIONS);

    const result = await writeStoryLoader(
      args({ url: '/stories/new', user: TEST_USER }),
    );

    expect(getSeriesOptions).toHaveBeenCalledWith(TEST_USER.id);
    expect(createSeriesRepository).toHaveBeenCalledWith({
      url: TEST_ENV.SUPABASE_URL,
      apiKey: TEST_ENV.SUPABASE_PUBLISHABLE_KEY,
    });
    expect(result.series).toEqual(SERIES_OPTIONS);
  });

  it('비로그인이면 시리즈 목록을 조회하지 않는다', async () => {
    await catchRouteResult(() =>
      writeStoryLoader(args({ url: '/stories/new' })),
    );

    expect(getSeriesOptions).not.toHaveBeenCalled();
  });
});
