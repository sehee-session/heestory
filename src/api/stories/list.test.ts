// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createStoryRepository } from '~/entities/story';
import {
  createTestContext,
  routeArgs,
  TEST_ENV,
  toRouteResult,
} from '~/shared/config/route-test-utils';

import { loader } from './list';

vi.mock('~/entities/story', async (importOriginal) => ({
  ...(await importOriginal<typeof import('~/entities/story')>()),
  createStoryRepository: vi.fn(),
}));

const getStoryList = vi.fn();

const run = (query: string) =>
  loader(
    routeArgs({
      request: new Request(`https://heestory.test/api/stories/list${query}`),
      context: createTestContext(),
    }),
  );

describe('GET /api/stories/list', () => {
  beforeEach(() => {
    getStoryList.mockReset().mockResolvedValue({
      stories: [],
      nextCursor: null,
      hasNextPage: false,
    });
    vi.mocked(createStoryRepository).mockReturnValue({
      getStoryList,
    } as unknown as ReturnType<typeof createStoryRepository>);
  });

  it('비로그인용(accessToken 없음) 레포지토리로 목록을 조회해 돌려준다', async () => {
    const page = {
      stories: [{ id: '1' }],
      nextCursor: 'c1',
      hasNextPage: true,
    };
    getStoryList.mockResolvedValue(page);

    const result = await toRouteResult(await run(''));

    expect(result).toEqual(
      expect.objectContaining({ status: 200, body: page }),
    );
    expect(createStoryRepository).toHaveBeenCalledWith({
      url: TEST_ENV.SUPABASE_URL,
      apiKey: TEST_ENV.SUPABASE_PUBLISHABLE_KEY,
    });
  });

  it('파라미터가 없으면 first 10, after·userKey는 null로 조회한다', async () => {
    await run('');

    expect(getStoryList).toHaveBeenCalledWith({
      first: 10,
      after: null,
      userKey: null,
    });
  });

  it('after와 user_key를 그대로 넘긴다', async () => {
    await run('?first=2&after=c2&user_key=u1');

    expect(getStoryList).toHaveBeenCalledWith({
      first: 2,
      after: 'c2',
      userKey: 'u1',
    });
  });

  it.each([
    ['100', 12],
    ['12', 12],
    ['1', 1],
    ['0', 10],
    ['-3', 10],
    ['2.5', 10],
    ['abc', 10],
  ])(
    'first=%s 는 %i 개로 조회한다 (1~12, 잘못된 값은 10)',
    async (first, expected) => {
      await run(`?first=${first}`);

      expect(getStoryList).toHaveBeenCalledWith(
        expect.objectContaining({ first: expected }),
      );
    },
  );
});
