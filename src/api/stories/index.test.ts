// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createStoryRepository } from '~/server/story/repository.server';
import type { AuthUser } from '~/entities/auth';
import {
  catchRouteResult,
  createSupabaseMock,
  createTestContext,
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

const ENDPOINT = 'https://heestory.test/api/stories';
const createStory = vi.fn();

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
