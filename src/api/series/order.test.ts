// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createSeriesRepository } from '~/server/series/repository.server';
import type { AuthUser } from '~/entities/user';
import {
  catchRouteResult,
  createSupabaseMock,
  createTestContext,
  graphqlClientError,
  jsonRequest,
  routeArgs,
  TEST_USER,
  toRouteResult,
  type SupabaseMock,
} from '~/server/route-test-utils';

import { action } from './order';

vi.mock('~/server/series/repository.server', () => ({
  createSeriesRepository: vi.fn(),
}));

const SERIES_ID = '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d';
const ENDPOINT = `https://heestory.test/api/series/${SERIES_ID}/order`;
const STORY_1 = '11111111-1111-4111-8111-111111111111';
const STORY_2 = '22222222-2222-4222-8222-222222222222';
const OTHER_STORY = '33333333-3333-4333-8333-333333333333';

const seriesOwner = (userKey = TEST_USER.id) => ({
  id: SERIES_ID,
  user_key: userKey,
});

const getSeriesOwner = vi.fn();
const reorderSeriesStories = vi.fn();

let supabase: SupabaseMock;

const run = (
  request: Request,
  {
    id = SERIES_ID,
    user = TEST_USER,
  }: { id?: string; user?: AuthUser | null } = {},
) =>
  action(
    routeArgs({
      request,
      params: { id },
      context: createTestContext({ user, supabase }),
    }),
  );

describe('PATCH /api/series/:id/order', () => {
  beforeEach(() => {
    supabase = createSupabaseMock();
    getSeriesOwner.mockReset().mockResolvedValue(seriesOwner());
    reorderSeriesStories.mockReset().mockResolvedValue([
      { id: STORY_2, series_order: 1 },
      { id: STORY_1, series_order: 2 },
    ]);
    vi.mocked(createSeriesRepository).mockReturnValue({
      getSeriesOwner,
      reorderSeriesStories,
    } as unknown as ReturnType<typeof createSeriesRepository>);
  });

  it('새 순서대로 저장하고 seriesId를 돌려준다', async () => {
    const result = await toRouteResult(
      await run(
        jsonRequest(ENDPOINT, 'PATCH', { storyIds: [STORY_2, STORY_1] }),
      ),
    );

    expect(result).toMatchObject({
      status: 200,
      body: { success: true, seriesId: SERIES_ID },
    });
    expect(reorderSeriesStories).toHaveBeenCalledWith({
      seriesId: SERIES_ID,
      storyIds: [STORY_2, STORY_1],
    });
  });

  it('PATCH가 아니면 405와 Allow 헤더를 돌려준다', async () => {
    const result = await toRouteResult(
      await run(jsonRequest(ENDPOINT, 'PUT', { storyIds: [STORY_1] })),
    );

    expect(result.status).toBe(405);
    expect(result.headers.get('Allow')).toBe('PATCH');
  });

  it('비로그인이면 401', async () => {
    const result = await catchRouteResult(() =>
      run(jsonRequest(ENDPOINT, 'PATCH', { storyIds: [STORY_1] }), {
        user: null,
      }),
    );

    expect(result).toMatchObject({
      status: 401,
      body: { error: '로그인이 필요합니다.' },
    });
    expect(reorderSeriesStories).not.toHaveBeenCalled();
  });

  it('id가 없으면 400', async () => {
    const result = await toRouteResult(
      await run(jsonRequest(ENDPOINT, 'PATCH', { storyIds: [STORY_1] }), {
        id: '',
      }),
    );

    expect(result).toMatchObject({
      status: 400,
      body: { error: '시리즈 ID가 필요합니다.' },
    });
  });

  it('id가 UUID 모양이 아니면 조회하지 않고 404', async () => {
    const result = await toRouteResult(
      await run(jsonRequest(ENDPOINT, 'PATCH', { storyIds: [STORY_1] }), {
        id: 'abc',
      }),
    );

    expect(result).toMatchObject({
      status: 404,
      body: { error: '시리즈를 찾을 수 없습니다.' },
    });
    expect(getSeriesOwner).not.toHaveBeenCalled();
    expect(reorderSeriesStories).not.toHaveBeenCalled();
  });

  it('비로그인이면 id가 이상해도 404보다 먼저 401', async () => {
    const result = await catchRouteResult(() =>
      run(jsonRequest(ENDPOINT, 'PATCH', { storyIds: [STORY_1] }), {
        id: 'abc',
        user: null,
      }),
    );

    expect(result).toMatchObject({
      status: 401,
      body: { error: '로그인이 필요합니다.' },
    });
  });

  it('시리즈가 없으면 404', async () => {
    getSeriesOwner.mockResolvedValue(undefined);

    const result = await toRouteResult(
      await run(
        jsonRequest(ENDPOINT, 'PATCH', { storyIds: [STORY_2, STORY_1] }),
      ),
    );

    expect(result.status).toBe(404);
    expect(reorderSeriesStories).not.toHaveBeenCalled();
  });

  it('다른 사람의 시리즈면 403', async () => {
    getSeriesOwner.mockResolvedValue(seriesOwner('someone-else'));

    const result = await toRouteResult(
      await run(
        jsonRequest(ENDPOINT, 'PATCH', { storyIds: [STORY_2, STORY_1] }),
      ),
    );

    expect(result).toMatchObject({
      status: 403,
      body: { error: '접근 권한이 없습니다.' },
    });
    expect(reorderSeriesStories).not.toHaveBeenCalled();
  });

  it.each([
    ['JSON이 아닌 body', new Request(ENDPOINT, { method: 'PATCH', body: '{' })],
    ['빈 목록', jsonRequest(ENDPOINT, 'PATCH', { storyIds: [] })],
    [
      '중복된 id',
      jsonRequest(ENDPOINT, 'PATCH', { storyIds: [STORY_1, STORY_1] }),
    ],
  ])('%s 은 400', async (_, request) => {
    const result = await toRouteResult(await run(request));

    expect(result).toMatchObject({
      status: 400,
      body: { error: '입력한 내용을 확인해주세요.' },
    });
    expect(reorderSeriesStories).not.toHaveBeenCalled();
  });

  describe('저장 중 DB 에러', () => {
    it.each([
      ['글이 빠진 목록', [STORY_1]],
      ['시리즈에 없는 글이 섞인 목록', [STORY_1, OTHER_STORY]],
      ['글이 더 많은 목록', [STORY_1, STORY_2, OTHER_STORY]],
    ])('%s 이라 DB가 거절하면 400', async (_, storyIds) => {
      reorderSeriesStories.mockRejectedValue(
        graphqlClientError('story ids do not match series'),
      );

      const result = await toRouteResult(
        await run(jsonRequest(ENDPOINT, 'PATCH', { storyIds })),
      );

      expect(result).toMatchObject({
        status: 400,
        body: { error: '입력한 내용을 확인해주세요.' },
      });
      expect(reorderSeriesStories).toHaveBeenCalledWith({
        seriesId: SERIES_ID,
        storyIds,
      });
    });

    it('확인 뒤 시리즈가 지워졌으면 404', async () => {
      reorderSeriesStories.mockRejectedValue(
        graphqlClientError('series not found or not owned'),
      );

      const result = await toRouteResult(
        await run(
          jsonRequest(ENDPOINT, 'PATCH', { storyIds: [STORY_2, STORY_1] }),
        ),
      );

      expect(result).toMatchObject({
        status: 404,
        body: { error: '시리즈를 찾을 수 없습니다.' },
      });
    });

    it('모르는 DB 에러는 500으로 둔다', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      reorderSeriesStories.mockRejectedValue(
        graphqlClientError('permission denied'),
      );

      const result = await toRouteResult(
        await run(
          jsonRequest(ENDPOINT, 'PATCH', { storyIds: [STORY_2, STORY_1] }),
        ),
      );

      expect(result).toMatchObject({
        status: 500,
        body: {
          error: '서버에서 문제가 발생했습니다. 잠시 후 다시 시도해주세요.',
        },
      });
    });
  });

  it('저장된 글 수가 보낸 수와 다르면 500', async () => {
    reorderSeriesStories.mockResolvedValue([{ id: STORY_2, series_order: 1 }]);

    const result = await toRouteResult(
      await run(
        jsonRequest(ENDPOINT, 'PATCH', { storyIds: [STORY_2, STORY_1] }),
      ),
    );

    expect(result).toMatchObject({
      status: 500,
      body: { error: '시리즈 순서 저장에 실패했습니다.' },
    });
  });
});
