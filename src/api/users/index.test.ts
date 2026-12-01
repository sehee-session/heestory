// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createUserRepository } from '~/entities/user';
import {
  createTestContext,
  routeArgs,
  toRouteResult,
} from '~/shared/config/route-test-utils';

import { loader } from './index';

vi.mock('~/entities/user', async (importOriginal) => ({
  ...(await importOriginal<typeof import('~/entities/user')>()),
  createUserRepository: vi.fn(),
}));

const fetchUser = vi.fn();

const run = (query: string) =>
  loader(
    routeArgs({
      request: new Request(`https://heestory.test/api/users${query}`),
      context: createTestContext(),
    }),
  );

describe('GET /api/users', () => {
  beforeEach(() => {
    fetchUser.mockReset();
    vi.mocked(createUserRepository).mockReturnValue({
      fetchUser,
    } as unknown as ReturnType<typeof createUserRepository>);
  });

  it('username으로 사용자를 찾아 돌려준다', async () => {
    const user = { id: 'u1', username: 'hee' };
    fetchUser.mockResolvedValue(user);

    const result = await toRouteResult(await run('?username=hee'));

    expect(result).toMatchObject({ status: 200, body: user });
    expect(fetchUser).toHaveBeenCalledWith('hee');
  });

  it('username이 없으면 400', async () => {
    const result = await toRouteResult(await run(''));

    expect(result).toMatchObject({
      status: 400,
      body: '사용자 이름이 필요합니다.',
    });
    expect(fetchUser).not.toHaveBeenCalled();
  });

  it('사용자가 없으면 404', async () => {
    fetchUser.mockResolvedValue(undefined);

    const result = await toRouteResult(await run('?username=nobody'));

    expect(result).toMatchObject({
      status: 404,
      body: '사용자를 찾을 수 없습니다.',
    });
  });
});
