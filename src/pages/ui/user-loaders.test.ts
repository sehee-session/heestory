// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createSeriesRepository } from '~/server/series/repository.server';
import { createUserRepository } from '~/server/user/repository.server';
import type { UserResponse } from '~/entities/user/model/response';
import type { AuthUser } from '~/entities/auth';
import {
  catchRouteResult,
  createTestContext,
  routeArgs,
  TEST_USER,
} from '~/server/route-test-utils';

import { loader as editUserLoader } from './edit-user';
import { loader as userLoader } from './user';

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

  it('사용자가 없으면 404를 throw한다', async () => {
    fetchUser.mockResolvedValue(undefined);

    const result = await catchRouteResult(() => userLoader(args()));

    expect(result).toMatchObject({
      status: 404,
      body: '사용자를 찾을 수 없습니다.',
    });
  });
});

describe('edit-user 페이지 loader (/users/:username/edit)', () => {
  const editArgs = ({
    username = 'hee',
    user = null,
  }: {
    username?: string;
    user?: AuthUser | null;
  } = {}) =>
    routeArgs<never>({
      request: new Request(`https://heestory.test/users/${username}/edit`),
      params: { username },
      context: createTestContext({ user }),
    });

  it('본인이면 User 엔티티로 변환해 돌려준다', async () => {
    const { user } = await editUserLoader(editArgs({ user: TEST_USER }));

    expect(user).toEqual({
      id: TEST_USER.id,
      username: 'hee',
      avatarUrl: null,
      intro: 'hello',
      createdAt: new Date('2026-01-01T00:00:00.000Z'),
      updatedAt: new Date('2026-01-01T00:00:00.000Z'),
    });
  });

  it('비로그인이면 사용자를 조회하지 않고 로그인 페이지로 보낸다', async () => {
    const result = await catchRouteResult(() => editUserLoader(editArgs()));

    expect(result.status).toBe(302);
    expect(result.headers.get('Location')).toBe(
      '/sign-in?returnTo=%2Fusers%2Fhee%2Fedit',
    );
    expect(fetchUser).not.toHaveBeenCalled();
  });

  it('username이 없으면 400을 throw한다', async () => {
    const result = await catchRouteResult(() =>
      editUserLoader(editArgs({ username: '', user: TEST_USER })),
    );

    expect(result.status).toBe(400);
  });

  it('사용자가 없으면 404를 throw한다', async () => {
    fetchUser.mockResolvedValue(undefined);

    const result = await catchRouteResult(() =>
      editUserLoader(editArgs({ user: TEST_USER })),
    );

    expect(result.status).toBe(404);
  });

  it('다른 사용자의 프로필이면 403을 throw한다', async () => {
    const result = await catchRouteResult(() =>
      editUserLoader(editArgs({ user: { ...TEST_USER, id: 'someone-else' } })),
    );

    expect(result).toMatchObject({
      status: 403,
      body: '접근 권한이 없습니다.',
    });
  });
});
