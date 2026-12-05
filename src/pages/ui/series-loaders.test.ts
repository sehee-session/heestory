// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { AuthUser } from '~/entities/auth';
import type { SeriesResponse } from '~/entities/series';
import type { UserResponse } from '~/entities/user/model/response';
import { createSeriesRepository } from '~/server/series/repository.server';
import { createUserRepository } from '~/server/user/repository.server';
import {
  catchRouteResult,
  createTestContext,
  routeArgs,
  TEST_USER,
} from '~/server/route-test-utils';

import { loader } from './manage-series';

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

const seriesResponse: SeriesResponse = {
  id: 'se1',
  user_key: TEST_USER.id,
  title: '회고록',
  thumbnail_url: null,
  created_at: '2026-01-01T00:00:00.000Z',
  updated_at: '2026-01-02T00:00:00.000Z',
  storiesCollection: {
    edges: [
      {
        node: {
          id: 's1',
          title: '1편',
          summary: '',
          thumbnail_url: null,
          series_order: 1,
          created_at: '2026-01-01T00:00:00.000Z',
        },
      },
    ],
  },
};

const fetchUser = vi.fn();
const getSeriesList = vi.fn();

const args = ({
  username = 'hee',
  user = null,
}: {
  username?: string;
  user?: AuthUser | null;
} = {}) =>
  routeArgs<never>({
    request: new Request(`https://heestory.test/users/${username}/series`),
    params: { username },
    context: createTestContext({ user }),
  });

beforeEach(() => {
  fetchUser.mockReset().mockResolvedValue(userResponse);
  getSeriesList.mockReset().mockResolvedValue([seriesResponse]);
  vi.mocked(createUserRepository).mockReturnValue({
    fetchUser,
  } as unknown as ReturnType<typeof createUserRepository>);
  vi.mocked(createSeriesRepository).mockReturnValue({
    getSeriesList,
  } as unknown as ReturnType<typeof createSeriesRepository>);
});

describe('manage-series 페이지 loader (/users/:username/series)', () => {
  it('본인이면 내 id로 시리즈 목록을 조회해 Series 엔티티로 돌려준다', async () => {
    const { seriesList } = await loader(args({ user: TEST_USER }));

    expect(fetchUser).toHaveBeenCalledWith('hee');
    expect(getSeriesList).toHaveBeenCalledWith(TEST_USER.id);
    expect(seriesList).toEqual([
      {
        id: 'se1',
        userKey: TEST_USER.id,
        title: '회고록',
        thumbnailUrl: null,
        stories: [
          {
            id: 's1',
            title: '1편',
            summary: '',
            thumbnailUrl: null,
            seriesOrder: 1,
            createdAt: new Date('2026-01-01T00:00:00.000Z'),
          },
        ],
        createdAt: new Date('2026-01-01T00:00:00.000Z'),
        updatedAt: new Date('2026-01-02T00:00:00.000Z'),
      },
    ]);
  });

  it('비로그인이면 아무것도 조회하지 않고 로그인 페이지로 보낸다', async () => {
    const result = await catchRouteResult(() => loader(args()));

    expect(result.status).toBe(302);
    expect(result.headers.get('Location')).toBe(
      '/sign-in?returnTo=%2Fusers%2Fhee%2Fseries',
    );
    expect(fetchUser).not.toHaveBeenCalled();
    expect(getSeriesList).not.toHaveBeenCalled();
  });

  it('username이 없으면 400을 throw한다', async () => {
    const result = await catchRouteResult(() =>
      loader(args({ username: '', user: TEST_USER })),
    );

    expect(result.status).toBe(400);
  });

  it('사용자가 없으면 404를 throw한다', async () => {
    fetchUser.mockResolvedValue(undefined);

    const result = await catchRouteResult(() =>
      loader(args({ user: TEST_USER })),
    );

    expect(result).toMatchObject({
      status: 404,
      body: '사용자를 찾을 수 없습니다.',
    });
    expect(getSeriesList).not.toHaveBeenCalled();
  });

  // 남의 시리즈 목록을 관리 화면으로 열 수 없어야 한다
  it('다른 사용자의 관리 화면이면 시리즈를 조회하지 않고 403을 throw한다', async () => {
    const result = await catchRouteResult(() =>
      loader(args({ user: { ...TEST_USER, id: 'someone-else' } })),
    );

    expect(result).toMatchObject({
      status: 403,
      body: '접근 권한이 없습니다.',
    });
    expect(getSeriesList).not.toHaveBeenCalled();
  });
});
