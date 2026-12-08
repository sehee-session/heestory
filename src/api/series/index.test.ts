// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createSeriesRepository } from '~/server/series/repository.server';
import type { AuthUser } from '~/entities/auth';
import {
  catchRouteResult,
  createSupabaseMock,
  createTestContext,
  graphqlClientError,
  jsonRequest,
  routeArgs,
  TEST_ENV,
  TEST_USER,
  toRouteResult,
  type SupabaseMock,
} from '~/server/route-test-utils';

import { action } from './index';

vi.mock('~/server/series/repository.server', () => ({
  createSeriesRepository: vi.fn(),
}));

const ENDPOINT = 'https://heestory.test/api/series';
const IMAGE_URL = `/images/${TEST_USER.id}/9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d.png`;
const createSeries = vi.fn();

let supabase: SupabaseMock | null;

const run = (request: Request, user: AuthUser | null = TEST_USER) =>
  action(
    routeArgs({
      request,
      context: createTestContext({ user, supabase }),
    }),
  );

describe('POST /api/series', () => {
  beforeEach(() => {
    supabase = createSupabaseMock();
    createSeries.mockReset().mockResolvedValue({ id: 'new-series' });
    vi.mocked(createSeriesRepository).mockReturnValue({
      createSeries,
    } as unknown as ReturnType<typeof createSeriesRepository>);
  });

  it('시리즈를 만들고 seriesId를 돌려준다', async () => {
    const result = await toRouteResult(
      await run(
        jsonRequest(ENDPOINT, 'POST', {
          title: '  디자인 시스템 ',
          thumbnailUrl: IMAGE_URL,
        }),
      ),
    );

    expect(result).toMatchObject({
      status: 200,
      body: { success: true, seriesId: 'new-series' },
    });
    expect(createSeries).toHaveBeenCalledWith({
      title: '디자인 시스템',
      thumbnailUrl: IMAGE_URL,
    });
    expect(createSeriesRepository).toHaveBeenCalledWith({
      url: TEST_ENV.SUPABASE_URL,
      apiKey: TEST_ENV.SUPABASE_PUBLISHABLE_KEY,
      accessToken: 'access-token',
    });
  });

  it('POST가 아니면 405와 Allow 헤더를 돌려준다', async () => {
    const result = await toRouteResult(
      await run(jsonRequest(ENDPOINT, 'PATCH', {})),
    );

    expect(result.status).toBe(405);
    expect(result.headers.get('Allow')).toBe('POST');
  });

  it('비로그인이면 로그인 페이지로 보낸다', async () => {
    const result = await catchRouteResult(() =>
      run(jsonRequest(ENDPOINT, 'POST', { title: 't' }), null),
    );

    expect(result.status).toBe(302);
    expect(result.headers.get('Location')).toBe(
      '/sign-in?returnTo=%2Fapi%2Fseries',
    );
    expect(createSeries).not.toHaveBeenCalled();
  });

  it('supabase context가 없으면 500', async () => {
    supabase = null;

    const result = await catchRouteResult(() =>
      run(jsonRequest(ENDPOINT, 'POST', { title: 't' })),
    );

    expect(result.status).toBe(500);
  });

  it('세션이 없으면 401', async () => {
    supabase!.auth.getSession.mockResolvedValue({
      data: { session: null },
      error: null,
    });

    const result = await catchRouteResult(() =>
      run(jsonRequest(ENDPOINT, 'POST', { title: 't' })),
    );

    expect(result.status).toBe(401);
  });

  it.each([
    ['JSON이 아닌 body', new Request(ENDPOINT, { method: 'POST', body: 'x' })],
    ['공백만 있는 제목', jsonRequest(ENDPOINT, 'POST', { title: '  ' })],
    ['너무 긴 제목', jsonRequest(ENDPOINT, 'POST', { title: 'a'.repeat(101) })],
    [
      '업로드 주소가 아닌 이미지',
      jsonRequest(ENDPOINT, 'POST', {
        title: 't',
        thumbnailUrl: 'https://evil.test/a.png',
      }),
    ],
  ])('%s 은 400', async (_, request) => {
    const result = await toRouteResult(await run(request));

    expect(result).toMatchObject({
      status: 400,
      body: { error: '입력한 내용을 확인해주세요.' },
    });
    expect(createSeries).not.toHaveBeenCalled();
  });

  describe('저장 중 DB 에러', () => {
    it('시리즈 개수 상한이면 409와 이유를 돌려준다', async () => {
      createSeries.mockRejectedValue(
        graphqlClientError('series limit reached'),
      );

      const result = await toRouteResult(
        await run(jsonRequest(ENDPOINT, 'POST', { title: 't' })),
      );

      expect(result).toMatchObject({
        status: 409,
        body: { error: '시리즈는 최대 1000개까지 만들 수 있습니다.' },
      });
    });

    it('모르는 DB 에러는 500으로 둔다', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      createSeries.mockRejectedValue(graphqlClientError('permission denied'));

      const result = await toRouteResult(
        await run(jsonRequest(ENDPOINT, 'POST', { title: 't' })),
      );

      expect(result).toMatchObject({
        status: 500,
        body: {
          error: '서버에서 문제가 발생했습니다. 잠시 후 다시 시도해주세요.',
        },
      });
    });
  });

  it('저장 결과가 없으면 500', async () => {
    createSeries.mockResolvedValue(null);

    const result = await toRouteResult(
      await run(jsonRequest(ENDPOINT, 'POST', { title: 't' })),
    );

    expect(result).toMatchObject({
      status: 500,
      body: { error: '시리즈 저장에 실패했습니다.' },
    });
  });
});
