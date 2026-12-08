// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createSeriesRepository } from '~/server/series/repository.server';
import { createStoryRepository } from '~/server/story/repository.server';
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

vi.mock('~/server/story/repository.server', () => ({
  createStoryRepository: vi.fn(),
}));
vi.mock('~/server/series/repository.server', () => ({
  createSeriesRepository: vi.fn(),
}));

const ENDPOINT = 'https://heestory.test/api/stories';
const SERIES_ID = '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d';
const createStory = vi.fn();
const getSeriesOwner = vi.fn();

let supabase: SupabaseMock;

const run = (request: Request, user: AuthUser | null = TEST_USER) =>
  action(
    routeArgs({
      request,
      context: createTestContext({ user, supabase }),
    }),
  );

describe('POST /api/stories', () => {
  beforeEach(() => {
    supabase = createSupabaseMock();
    createStory.mockReset().mockResolvedValue({ id: 'new-story' });
    vi.mocked(createStoryRepository).mockReturnValue({
      createStory,
    } as unknown as ReturnType<typeof createStoryRepository>);
    getSeriesOwner
      .mockReset()
      .mockResolvedValue({ id: SERIES_ID, user_key: TEST_USER.id });
    vi.mocked(createSeriesRepository).mockReturnValue({
      getSeriesOwner,
    } as unknown as ReturnType<typeof createSeriesRepository>);
  });

  it('글을 만들고 storyId를 돌려준다', async () => {
    const result = await toRouteResult(
      await run(jsonRequest(ENDPOINT, 'POST', { title: 't', content: 'c' })),
    );

    expect(result).toMatchObject({
      status: 200,
      body: { success: true, storyId: 'new-story' },
    });
    expect(createStory).toHaveBeenCalledWith({ title: 't', content: 'c' });
    expect(createStoryRepository).toHaveBeenCalledWith({
      url: TEST_ENV.SUPABASE_URL,
      apiKey: TEST_ENV.SUPABASE_PUBLISHABLE_KEY,
      accessToken: 'access-token',
    });
  });

  it('POST가 아니면 405와 Allow 헤더를 돌려준다', async () => {
    const result = await toRouteResult(
      await run(jsonRequest(ENDPOINT, 'PUT', {})),
    );

    expect(result.status).toBe(405);
    expect(result.headers.get('Allow')).toBe('POST');
  });

  it('비로그인이면 로그인 페이지로 보낸다', async () => {
    const result = await catchRouteResult(() =>
      run(jsonRequest(ENDPOINT, 'POST', { title: 't', content: 'c' }), null),
    );

    expect(result.status).toBe(302);
    expect(result.headers.get('Location')).toBe(
      '/sign-in?returnTo=%2Fapi%2Fstories',
    );
    expect(createStory).not.toHaveBeenCalled();
  });

  it('supabase context가 없으면 500', async () => {
    const result = await catchRouteResult(() =>
      action(
        routeArgs({
          request: jsonRequest(ENDPOINT, 'POST', { title: 't', content: 'c' }),
          context: createTestContext({ user: TEST_USER, supabase: null }),
        }),
      ),
    );

    expect(result.status).toBe(500);
  });

  it('세션이 없으면 401', async () => {
    supabase.auth.getSession.mockResolvedValue({
      data: { session: null },
      error: null,
    });

    const result = await catchRouteResult(() =>
      run(jsonRequest(ENDPOINT, 'POST', { title: 't', content: 'c' })),
    );

    expect(result).toMatchObject({
      status: 401,
      body: { error: '인증 세션을 확인할 수 없습니다.' },
    });
  });

  it('썸네일 주소가 있으면 함께 저장한다', async () => {
    const thumbnailUrl = `/images/${TEST_USER.id}/9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d.jpg`;

    const result = await toRouteResult(
      await run(
        jsonRequest(ENDPOINT, 'POST', {
          title: 't',
          content: 'c',
          thumbnailUrl,
        }),
      ),
    );

    expect(result.status).toBe(200);
    expect(createStory).toHaveBeenCalledWith({
      title: 't',
      content: 'c',
      thumbnailUrl,
    });
  });

  it.each([
    ['JSON이 아닌 body', new Request(ENDPOINT, { method: 'POST', body: 'x' })],
    ['빈 제목', jsonRequest(ENDPOINT, 'POST', { title: '', content: 'c' })],
    [
      '업로드 주소가 아닌 썸네일',
      jsonRequest(ENDPOINT, 'POST', {
        title: 't',
        content: 'c',
        thumbnailUrl: '/images/../secret.png',
      }),
    ],
  ])('%s 은 400', async (_, request) => {
    const result = await toRouteResult(await run(request));

    expect(result).toMatchObject({
      status: 400,
      body: { error: '입력한 내용을 확인해주세요.' },
    });
    expect(createStory).not.toHaveBeenCalled();
  });

  describe('시리즈', () => {
    it('내 시리즈면 확인한 뒤 시리즈와 함께 저장한다', async () => {
      const result = await toRouteResult(
        await run(
          jsonRequest(ENDPOINT, 'POST', {
            title: 't',
            content: 'c',
            seriesId: SERIES_ID,
          }),
        ),
      );

      expect(result.status).toBe(200);
      expect(getSeriesOwner).toHaveBeenCalledWith(SERIES_ID);
      expect(createStory).toHaveBeenCalledWith({
        title: 't',
        content: 'c',
        seriesId: SERIES_ID,
      });
    });

    it('다른 사람의 시리즈면 403이고 글을 저장하지 않는다', async () => {
      getSeriesOwner.mockResolvedValue({
        id: SERIES_ID,
        user_key: 'someone-else',
      });

      const result = await toRouteResult(
        await run(
          jsonRequest(ENDPOINT, 'POST', {
            title: 't',
            content: 'c',
            seriesId: SERIES_ID,
          }),
        ),
      );

      expect(result).toMatchObject({
        status: 403,
        body: { error: '접근 권한이 없습니다.' },
      });
      expect(createStory).not.toHaveBeenCalled();
    });

    it('없는 시리즈면 404이고 글을 저장하지 않는다', async () => {
      getSeriesOwner.mockResolvedValue(undefined);

      const result = await toRouteResult(
        await run(
          jsonRequest(ENDPOINT, 'POST', {
            title: 't',
            content: 'c',
            seriesId: SERIES_ID,
          }),
        ),
      );

      expect(result).toMatchObject({
        status: 404,
        body: { error: '시리즈를 찾을 수 없습니다.' },
      });
      expect(createStory).not.toHaveBeenCalled();
    });

    it.each([
      ['null', { seriesId: null }],
      ['없음', {}],
    ])('seriesId가 %s 이면 시리즈를 확인하지 않는다', async (_, extra) => {
      const result = await toRouteResult(
        await run(
          jsonRequest(ENDPOINT, 'POST', { title: 't', content: 'c', ...extra }),
        ),
      );

      expect(result.status).toBe(200);
      expect(getSeriesOwner).not.toHaveBeenCalled();
      expect(createStory).toHaveBeenCalledWith({
        title: 't',
        content: 'c',
        ...extra,
      });
    });

    it('uuid가 아닌 seriesId는 400', async () => {
      const result = await toRouteResult(
        await run(
          jsonRequest(ENDPOINT, 'POST', {
            title: 't',
            content: 'c',
            seriesId: 'abc',
          }),
        ),
      );

      expect(result.status).toBe(400);
      expect(createStory).not.toHaveBeenCalled();
    });
  });

  describe('저장 중 DB 에러', () => {
    const body = { title: 't', content: 'c', seriesId: SERIES_ID };

    it('시리즈가 가득 찼으면 409와 이유를 돌려준다', async () => {
      createStory.mockRejectedValue(graphqlClientError('series is full'));

      const result = await toRouteResult(
        await run(jsonRequest(ENDPOINT, 'POST', body)),
      );

      expect(result).toMatchObject({
        status: 409,
        body: { error: '시리즈에 글을 더 넣을 수 없습니다. (최대 1000개)' },
      });
    });

    it.each([
      'series not owned by story author',
      'violates foreign key constraint "stories_series_fkey"',
    ])('확인 뒤 시리즈가 지워졌으면(%s) 404', async (message) => {
      createStory.mockRejectedValue(graphqlClientError(message));

      const result = await toRouteResult(
        await run(jsonRequest(ENDPOINT, 'POST', body)),
      );

      expect(result).toMatchObject({
        status: 404,
        body: { error: '시리즈를 찾을 수 없습니다.' },
      });
    });

    it('모르는 DB 에러는 500으로 둔다', async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      createStory.mockRejectedValue(graphqlClientError('permission denied'));

      const result = await toRouteResult(
        await run(jsonRequest(ENDPOINT, 'POST', body)),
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
    createStory.mockResolvedValue(undefined);

    const result = await toRouteResult(
      await run(jsonRequest(ENDPOINT, 'POST', { title: 't', content: 'c' })),
    );

    expect(result).toMatchObject({
      status: 500,
      body: { error: '스토리 저장에 실패했습니다.' },
    });
  });
});
