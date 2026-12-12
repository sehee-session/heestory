// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createSeriesRepository } from '~/server/series/repository.server';
import type { AuthUser } from '~/entities/user';
import {
  catchRouteResult,
  createSupabaseMock,
  createTestContext,
  jsonRequest,
  routeArgs,
  TEST_USER,
  toRouteResult,
  type SupabaseMock,
} from '~/server/route-test-utils';

import { action } from './id';

vi.mock('~/server/series/repository.server', () => ({
  createSeriesRepository: vi.fn(),
}));

const SERIES_ID = '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d';
const ENDPOINT = `https://heestory.test/api/series/${SERIES_ID}`;

const getSeriesOwner = vi.fn();
const updateSeries = vi.fn();
const deleteSeries = vi.fn();

let supabase: SupabaseMock | null;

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

describe('/api/series/:id', () => {
  beforeEach(() => {
    supabase = createSupabaseMock();
    getSeriesOwner
      .mockReset()
      .mockResolvedValue({ id: SERIES_ID, user_key: TEST_USER.id });
    updateSeries.mockReset().mockResolvedValue({ id: SERIES_ID });
    deleteSeries.mockReset().mockResolvedValue({ id: SERIES_ID });
    vi.mocked(createSeriesRepository).mockReturnValue({
      getSeriesOwner,
      updateSeries,
      deleteSeries,
    } as unknown as ReturnType<typeof createSeriesRepository>);
  });

  describe('공통 검사', () => {
    it('id가 없으면 400', async () => {
      const result = await toRouteResult(
        await run(jsonRequest(ENDPOINT, 'DELETE'), { id: '' }),
      );

      expect(result).toMatchObject({
        status: 400,
        body: { error: '시리즈 ID가 필요합니다.' },
      });
    });

    it('PATCH, DELETE가 아니면 405와 Allow 헤더를 돌려준다', async () => {
      const result = await toRouteResult(
        await run(jsonRequest(ENDPOINT, 'POST')),
      );

      expect(result.status).toBe(405);
      expect(result.headers.get('Allow')).toBe('PATCH, DELETE');
    });

    it('비로그인이면 401', async () => {
      const result = await catchRouteResult(() =>
        run(jsonRequest(ENDPOINT, 'DELETE'), { user: null }),
      );

      expect(result).toMatchObject({
        status: 401,
        body: { error: '로그인이 필요합니다.' },
      });
      expect(deleteSeries).not.toHaveBeenCalled();
    });

    it.each(['PATCH', 'DELETE'])(
      '%s: id가 UUID 모양이 아니면 조회하지 않고 404',
      async (method) => {
        const result = await toRouteResult(
          await run(jsonRequest(ENDPOINT, method, { title: 't' }), {
            id: 'abc',
          }),
        );

        expect(result).toMatchObject({
          status: 404,
          body: { error: '시리즈를 찾을 수 없습니다.' },
        });
        expect(createSeriesRepository).not.toHaveBeenCalled();
        expect(getSeriesOwner).not.toHaveBeenCalled();
      },
    );

    it('비로그인이면 id가 이상해도 404보다 먼저 401', async () => {
      const result = await catchRouteResult(() =>
        run(jsonRequest(ENDPOINT, 'DELETE'), { id: 'abc', user: null }),
      );

      expect(result).toMatchObject({
        status: 401,
        body: { error: '로그인이 필요합니다.' },
      });
    });

    it.each(['PATCH', 'DELETE'])('%s: 시리즈가 없으면 404', async (method) => {
      getSeriesOwner.mockResolvedValue(undefined);

      const result = await toRouteResult(
        await run(jsonRequest(ENDPOINT, method, { title: 't' })),
      );

      expect(result).toMatchObject({
        status: 404,
        body: { error: '시리즈를 찾을 수 없습니다.' },
      });
      expect(getSeriesOwner).toHaveBeenCalledWith(SERIES_ID);
      expect(updateSeries).not.toHaveBeenCalled();
      expect(deleteSeries).not.toHaveBeenCalled();
    });

    it.each(['PATCH', 'DELETE'])(
      '%s: 다른 사람의 시리즈면 403',
      async (method) => {
        getSeriesOwner.mockResolvedValue({
          id: SERIES_ID,
          user_key: 'someone-else',
        });

        const result = await toRouteResult(
          await run(jsonRequest(ENDPOINT, method, { title: 't' })),
        );

        expect(result).toMatchObject({
          status: 403,
          body: { error: '접근 권한이 없습니다.' },
        });
        expect(updateSeries).not.toHaveBeenCalled();
        expect(deleteSeries).not.toHaveBeenCalled();
      },
    );
  });

  describe('PATCH', () => {
    it('보낸 값만 수정하고 seriesId를 돌려준다', async () => {
      const result = await toRouteResult(
        await run(jsonRequest(ENDPOINT, 'PATCH', { title: ' 새 제목 ' })),
      );

      expect(result).toMatchObject({
        status: 200,
        body: { success: true, seriesId: SERIES_ID },
      });
      expect(updateSeries).toHaveBeenCalledWith({
        id: SERIES_ID,
        title: '새 제목',
      });
    });

    it('이미지를 null로 보내면 지운다', async () => {
      await run(jsonRequest(ENDPOINT, 'PATCH', { thumbnailUrl: null }));

      expect(updateSeries).toHaveBeenCalledWith({
        id: SERIES_ID,
        thumbnailUrl: null,
      });
    });

    it.each([
      [
        'JSON이 아닌 body',
        new Request(ENDPOINT, { method: 'PATCH', body: '{' }),
      ],
      ['바꿀 값이 없음', jsonRequest(ENDPOINT, 'PATCH', {})],
      ['공백만 있는 제목', jsonRequest(ENDPOINT, 'PATCH', { title: ' ' })],
    ])('%s 은 400', async (_, request) => {
      const result = await toRouteResult(await run(request));

      expect(result.status).toBe(400);
      expect(updateSeries).not.toHaveBeenCalled();
    });

    it('수정 결과가 없으면 500', async () => {
      updateSeries.mockResolvedValue(null);

      const result = await toRouteResult(
        await run(jsonRequest(ENDPOINT, 'PATCH', { title: 't' })),
      );

      expect(result).toMatchObject({
        status: 500,
        body: { error: '시리즈 수정에 실패했습니다.' },
      });
    });
  });

  describe('DELETE', () => {
    it('시리즈를 삭제하고 seriesId를 돌려준다', async () => {
      const result = await toRouteResult(
        await run(jsonRequest(ENDPOINT, 'DELETE')),
      );

      expect(result).toMatchObject({
        status: 200,
        body: { success: true, seriesId: SERIES_ID },
      });
      expect(deleteSeries).toHaveBeenCalledWith(SERIES_ID);
    });

    it('삭제 결과가 없으면 500', async () => {
      deleteSeries.mockResolvedValue(null);

      const result = await toRouteResult(
        await run(jsonRequest(ENDPOINT, 'DELETE')),
      );

      expect(result).toMatchObject({
        status: 500,
        body: { error: '시리즈 삭제에 실패했습니다.' },
      });
    });
  });
});
