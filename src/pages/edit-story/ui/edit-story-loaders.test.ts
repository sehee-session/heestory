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
  TEST_USER,
} from '~/server/route-test-utils';

import { loader as editStoryLoader } from './edit-story';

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

describe('edit-story 페이지 loader (/stories/:id/edit)', () => {
  const url = `/stories/${STORY_ID}/edit`;

  it('작성자 본인이면 글과 사용자를 돌려준다', async () => {
    const result = await editStoryLoader(args({ url, user: TEST_USER }));

    expect(result.user).toBe(TEST_USER);
    expect(result.story).toMatchObject({ id: STORY_ID, title: 'title' });
  });

  it('글의 시리즈 id와 내 시리즈 목록을 같이 돌려준다', async () => {
    getStoryById.mockResolvedValue({ ...storyResponse, series_id: 'series-2' });
    getSeriesOptions.mockResolvedValue(SERIES_OPTIONS);

    const result = await editStoryLoader(args({ url, user: TEST_USER }));

    expect(getSeriesOptions).toHaveBeenCalledWith(TEST_USER.id);
    expect(result.story.seriesId).toBe('series-2');
    expect(result.series).toEqual(SERIES_OPTIONS);
  });

  it('비로그인이면 글을 조회하지 않고 로그인 페이지로 보낸다', async () => {
    const result = await catchRouteResult(() => editStoryLoader(args({ url })));

    expect(result.status).toBe(302);
    expect(result.headers.get('Location')).toBe(
      `/sign-in?returnTo=%2Fstories%2F${STORY_ID}%2Fedit`,
    );
    expect(getStoryById).not.toHaveBeenCalled();
    expect(getSeriesOptions).not.toHaveBeenCalled();
  });

  it('id가 없으면 400을 throw한다', async () => {
    const result = await catchRouteResult(() =>
      editStoryLoader(args({ url, id: '', user: TEST_USER })),
    );

    expect(result.status).toBe(400);
  });

  it('id가 UUID 모양이 아니면 조회하지 않고 404를 throw한다', async () => {
    const result = await catchRouteResult(() =>
      editStoryLoader(
        args({ url: '/stories/abc/edit', id: 'abc', user: TEST_USER }),
      ),
    );

    expect(result).toMatchObject({
      status: 404,
      body: '스토리를 찾을 수 없습니다.',
    });
    expect(getStoryById).not.toHaveBeenCalled();
    expect(getSeriesOptions).not.toHaveBeenCalled();
  });

  it('비로그인이면 id가 이상해도 404보다 먼저 로그인 페이지로 보낸다', async () => {
    const result = await catchRouteResult(() =>
      editStoryLoader(args({ url: '/stories/abc/edit', id: 'abc' })),
    );

    expect(result.status).toBe(302);
  });

  it.each([
    [
      '글이 없으면',
      () => getStoryById.mockResolvedValue(undefined),
      TEST_USER,
      { status: 404, body: '스토리를 찾을 수 없습니다.' },
    ],
    [
      '다른 사람의 글이면',
      () => {},
      { ...TEST_USER, id: 'someone-else' },
      { status: 403, body: '접근 권한이 없습니다.' },
    ],
  ])(
    '%s 시리즈 목록을 조회하지 않고 그 상태를 throw한다',
    async (_, arrange, user, expected) => {
      arrange();
      getSeriesOptions.mockRejectedValue(new Error('series down'));

      const result = await catchRouteResult(() =>
        editStoryLoader(args({ url, user })),
      );

      expect(result).toMatchObject(expected);
      expect(getSeriesOptions).not.toHaveBeenCalled();
    },
  );
});
