// @vitest-environment node
import type { ShouldRevalidateFunctionArgs } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createSeriesRepository } from '~/server/series/repository.server';
import { createUserRepository } from '~/server/user/repository.server';
import type { SeriesSummaryResponse } from '~/entities/series';
import type { AuthUser, UserResponse } from '~/entities/user';
import {
  catchRouteResult,
  createTestContext,
  routeArgs,
  TEST_USER,
} from '~/server/route-test-utils';

import { shouldRevalidate, loader as userLoader } from './user';

vi.mock('~/server/user/repository.server', () => ({
  createUserRepository: vi.fn(),
}));

vi.mock('~/server/series/repository.server', () => ({
  createSeriesRepository: vi.fn(),
}));

const userResponse: UserResponse = {
  id: TEST_USER.id,
  username: 'hee',
  avatar_url: null,
  intro: 'hello',
  created_at: '2026-01-01T00:00:00.000Z',
  updated_at: '2026-01-01T00:00:00.000Z',
};

const fetchUser = vi.fn();
const getSeriesSummaries = vi.fn();

const args = ({
  username = 'hee',
  user = null,
}: {
  username?: string;
  user?: AuthUser | null;
} = {}) =>
  routeArgs<never>({
    request: new Request(`https://heestory.test/users/${username}`),
    params: { username },
    context: createTestContext({ user }),
  });

beforeEach(() => {
  fetchUser.mockReset().mockResolvedValue(userResponse);
  vi.mocked(createUserRepository).mockReturnValue({
    fetchUser,
  } as unknown as ReturnType<typeof createUserRepository>);
  getSeriesSummaries.mockReset().mockResolvedValue([]);
  vi.mocked(createSeriesRepository).mockReturnValue({
    getSeriesSummaries,
  } as unknown as ReturnType<typeof createSeriesRepository>);
});

describe('user 페이지 loader (/users/:username)', () => {
  it('사용자를 조회해 User 엔티티로 돌려준다', async () => {
    const { user } = await userLoader(args());

    expect(fetchUser).toHaveBeenCalledWith('hee');
    expect(user).toMatchObject({
      id: TEST_USER.id,
      username: 'hee',
      intro: 'hello',
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
    });
  });

  it('username이 없으면 400을 throw한다', async () => {
    const result = await catchRouteResult(() =>
      userLoader(args({ username: '' })),
    );

    expect(result).toMatchObject({
      status: 400,
      body: '사용자 이름이 필요합니다.',
    });
  });

  it('사용자가 없으면 404를 throw하고 시리즈는 조회하지 않는다', async () => {
    fetchUser.mockResolvedValue(undefined);

    const result = await catchRouteResult(() => userLoader(args()));

    expect(result).toMatchObject({
      status: 404,
      body: '사용자를 찾을 수 없습니다.',
    });
    expect(getSeriesSummaries).not.toHaveBeenCalled();
  });

  it('찾은 사용자 id로 시리즈 요약을 조회해 그리드용으로 바꿔 돌려준다', async () => {
    const summary: SeriesSummaryResponse = {
      id: 'series-1',
      title: '회고록',
      thumbnail_url: '/images/a.png',
      storiesCollection: { totalCount: 2 },
    };
    getSeriesSummaries.mockResolvedValue([summary]);

    const { series } = await userLoader(args());

    expect(getSeriesSummaries).toHaveBeenCalledWith(TEST_USER.id);
    expect(series).toEqual([
      {
        id: 'series-1',
        title: '회고록',
        thumbnailUrl: '/images/a.png',
        storyCount: 2,
      },
    ]);
  });
});

describe('user 페이지 shouldRevalidate', () => {
  const revalidate = ({
    current,
    next,
    formMethod,
  }: {
    current: string;
    next: string;
    formMethod?: string;
  }) =>
    shouldRevalidate({
      currentUrl: new URL(current, 'https://heestory.test'),
      nextUrl: new URL(next, 'https://heestory.test'),
      formMethod,
      defaultShouldRevalidate: true,
    } as ShouldRevalidateFunctionArgs);

  it.each([
    ['글 → 시리즈', '/users/hee', '/users/hee?tab=series'],
    ['시리즈 → 글', '/users/hee?tab=series', '/users/hee'],
  ])(
    '같은 사용자 화면에서 tab만 바뀌면(%s) 다시 조회하지 않는다',
    (_, current, next) => {
      expect(revalidate({ current, next })).toBe(false);
    },
  );

  it('tab 말고 다른 검색값이 바뀌면 기본값대로 다시 조회한다', () => {
    expect(
      revalidate({
        current: '/users/hee?tab=series',
        next: '/users/hee?tab=series&q=a',
      }),
    ).toBe(true);
  });

  it('다른 사용자 화면으로 가면 다시 조회한다', () => {
    expect(
      revalidate({
        current: '/users/hee?tab=series',
        next: '/users/kim?tab=series',
      }),
    ).toBe(true);
  });

  it('폼을 제출하면 tab만 바뀌어도 다시 조회한다', () => {
    expect(
      revalidate({
        current: '/users/hee',
        next: '/users/hee?tab=series',
        formMethod: 'POST',
      }),
    ).toBe(true);
  });
});
