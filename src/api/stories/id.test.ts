// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createSeriesRepository } from '~/server/series/repository.server';
import { createStoryRepository } from '~/server/story/repository.server';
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

import { action } from './id';

vi.mock('~/server/story/repository.server', () => ({
  createStoryRepository: vi.fn(),
}));
vi.mock('~/server/series/repository.server', () => ({
  createSeriesRepository: vi.fn(),
}));

const STORY_ID = '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d';
const ENDPOINT = `https://heestory.test/api/stories/${STORY_ID}`;
const validBody = {
  id: STORY_ID,
  title: 'new title',
  content: 'new content',
  userKey: TEST_USER.id,
};

const updateStory = vi.fn();
const deleteStory = vi.fn();
const getStoryById = vi.fn();
const getSeriesOwner = vi.fn();
const SERIES_ID = '11111111-2222-4333-8444-666666666666';

let supabase: SupabaseMock | null;

const run = (
  request: Request,
  {
    id = STORY_ID,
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

describe('/api/stories/:id', () => {
  beforeEach(() => {
    supabase = createSupabaseMock();
    updateStory.mockReset().mockResolvedValue({ id: STORY_ID });
    deleteStory.mockReset().mockResolvedValue({ id: STORY_ID });
    getStoryById
      .mockReset()
      .mockResolvedValue({ id: STORY_ID, user_key: TEST_USER.id });
    vi.mocked(createStoryRepository).mockReturnValue({
      updateStory,
      deleteStory,
      getStoryById,
    } as unknown as ReturnType<typeof createStoryRepository>);
    getSeriesOwner
      .mockReset()
      .mockResolvedValue({ id: SERIES_ID, user_key: TEST_USER.id });
    vi.mocked(createSeriesRepository).mockReturnValue({
      getSeriesOwner,
    } as unknown as ReturnType<typeof createSeriesRepository>);
  });

  describe('공통 검사', () => {
    it('id가 없으면 400', async () => {
      const result = await toRouteResult(
        await run(jsonRequest(ENDPOINT, 'PATCH', validBody), { id: '' }),
      );

      expect(result).toMatchObject({
        status: 400,
        body: { error: '스토리 ID가 필요합니다.' },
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
      expect(deleteStory).not.toHaveBeenCalled();
    });

    it('supabase context가 없으면 500', async () => {
      supabase = null;

      const result = await catchRouteResult(() =>
        run(jsonRequest(ENDPOINT, 'DELETE')),
      );

      expect(result.status).toBe(500);
    });

    it('세션 조회에 실패하면 401', async () => {
      supabase!.auth.getSession.mockResolvedValue({
        data: { session: null },
        error: new Error('expired'),
      });

      const result = await catchRouteResult(() =>
        run(jsonRequest(ENDPOINT, 'DELETE')),
      );

      expect(result.status).toBe(401);
    });
  });

  describe('글 존재·작성자 확인', () => {
    it.each(['PATCH', 'DELETE'])(
      '%s: id가 UUID 모양이 아니면 조회하지 않고 404',
      async (method) => {
        const result = await toRouteResult(
          await run(jsonRequest(ENDPOINT, method, validBody), { id: 'abc' }),
        );

        expect(result).toMatchObject({
          status: 404,
          body: { error: '스토리를 찾을 수 없습니다.' },
        });
        expect(createStoryRepository).not.toHaveBeenCalled();
        expect(getStoryById).not.toHaveBeenCalled();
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

    it.each(['PATCH', 'DELETE'])('%s: 글이 없으면 404', async (method) => {
      getStoryById.mockResolvedValue(undefined);

      const result = await toRouteResult(
        await run(jsonRequest(ENDPOINT, method, validBody)),
      );

      expect(result).toMatchObject({
        status: 404,
        body: { error: '스토리를 찾을 수 없습니다.' },
      });
      expect(getStoryById).toHaveBeenCalledWith(STORY_ID);
      expect(updateStory).not.toHaveBeenCalled();
      expect(deleteStory).not.toHaveBeenCalled();
    });

    it.each(['PATCH', 'DELETE'])(
      '%s: 다른 사람의 글이면 403',
      async (method) => {
        getStoryById.mockResolvedValue({
          id: STORY_ID,
          user_key: 'someone-else',
        });

        const result = await toRouteResult(
          await run(jsonRequest(ENDPOINT, method, validBody)),
        );

        expect(result).toMatchObject({
          status: 403,
          body: { error: '접근 권한이 없습니다.' },
        });
        expect(updateStory).not.toHaveBeenCalled();
        expect(deleteStory).not.toHaveBeenCalled();
      },
    );
  });

  describe('DELETE', () => {
    it('글을 삭제하고 storyId를 돌려준다', async () => {
      const result = await toRouteResult(
        await run(jsonRequest(ENDPOINT, 'DELETE')),
      );

      expect(result).toMatchObject({
        status: 200,
        body: { success: true, storyId: STORY_ID },
      });
      expect(deleteStory).toHaveBeenCalledWith(STORY_ID);
    });

    it('삭제 결과가 없으면 500', async () => {
      deleteStory.mockResolvedValue(null);

      const result = await toRouteResult(
        await run(jsonRequest(ENDPOINT, 'DELETE')),
      );

      expect(result).toMatchObject({
        status: 500,
        body: { error: '스토리 삭제에 실패했습니다.' },
      });
    });
  });

  describe('PATCH', () => {
    it('글을 수정하고 storyId를 돌려준다', async () => {
      const result = await toRouteResult(
        await run(jsonRequest(ENDPOINT, 'PATCH', validBody)),
      );

      expect(result).toMatchObject({
        status: 200,
        body: { success: true, storyId: STORY_ID },
      });
      expect(updateStory).toHaveBeenCalledWith(validBody);
    });

    it('body의 id·userKey가 달라도 주소의 id와 로그인 사용자로 수정한다', async () => {
      const otherId = '11111111-2222-4333-8444-555555555555';

      await run(
        jsonRequest(ENDPOINT, 'PATCH', {
          ...validBody,
          id: otherId,
          userKey: otherId,
        }),
      );

      expect(updateStory).toHaveBeenCalledWith({
        ...validBody,
        id: STORY_ID,
        userKey: TEST_USER.id,
      });
    });

    it.each([
      ['업로드 주소로 바꾸기', `/images/${TEST_USER.id}/${STORY_ID}.webp`],
      ['null로 지우기', null],
    ])('썸네일 %s', async (_, thumbnailUrl) => {
      const result = await toRouteResult(
        await run(
          jsonRequest(ENDPOINT, 'PATCH', { ...validBody, thumbnailUrl }),
        ),
      );

      expect(result.status).toBe(200);
      expect(updateStory).toHaveBeenCalledWith({ ...validBody, thumbnailUrl });
    });

    it.each([
      [
        'JSON이 아닌 body',
        new Request(ENDPOINT, { method: 'PATCH', body: '{' }),
      ],
      [
        '업로드 주소가 아닌 썸네일',
        jsonRequest(ENDPOINT, 'PATCH', {
          ...validBody,
          thumbnailUrl: 'https://evil.test/a.png',
        }),
      ],
      [
        'uuid가 아닌 id',
        jsonRequest(ENDPOINT, 'PATCH', { ...validBody, id: 'abc' }),
      ],
      [
        '빈 내용',
        jsonRequest(ENDPOINT, 'PATCH', { ...validBody, content: '' }),
      ],
    ])('%s 은 400', async (_, request) => {
      const result = await toRouteResult(await run(request));

      expect(result.status).toBe(400);
      expect(updateStory).not.toHaveBeenCalled();
    });

    describe('시리즈', () => {
      it('내 시리즈로 옮기면 확인한 뒤 함께 저장한다', async () => {
        const result = await toRouteResult(
          await run(
            jsonRequest(ENDPOINT, 'PATCH', {
              ...validBody,
              seriesId: SERIES_ID,
            }),
          ),
        );

        expect(result.status).toBe(200);
        expect(getSeriesOwner).toHaveBeenCalledWith(SERIES_ID);
        expect(updateStory).toHaveBeenCalledWith({
          ...validBody,
          seriesId: SERIES_ID,
        });
      });

      it('다른 사람의 시리즈면 403이고 글을 수정하지 않는다', async () => {
        getSeriesOwner.mockResolvedValue({
          id: SERIES_ID,
          user_key: 'someone-else',
        });

        const result = await toRouteResult(
          await run(
            jsonRequest(ENDPOINT, 'PATCH', {
              ...validBody,
              seriesId: SERIES_ID,
            }),
          ),
        );

        expect(result).toMatchObject({
          status: 403,
          body: { error: '접근 권한이 없습니다.' },
        });
        expect(updateStory).not.toHaveBeenCalled();
      });

      it('없는 시리즈면 404이고 글을 수정하지 않는다', async () => {
        getSeriesOwner.mockResolvedValue(undefined);

        const result = await toRouteResult(
          await run(
            jsonRequest(ENDPOINT, 'PATCH', {
              ...validBody,
              seriesId: SERIES_ID,
            }),
          ),
        );

        expect(result.status).toBe(404);
        expect(updateStory).not.toHaveBeenCalled();
      });

      it('seriesId가 null이면 확인 없이 시리즈에서 뺀다', async () => {
        await run(
          jsonRequest(ENDPOINT, 'PATCH', { ...validBody, seriesId: null }),
        );

        expect(getSeriesOwner).not.toHaveBeenCalled();
        expect(updateStory).toHaveBeenCalledWith({
          ...validBody,
          seriesId: null,
        });
      });

      it('seriesId를 안 보내면 시리즈를 확인하지 않고 그대로 둔다', async () => {
        await run(jsonRequest(ENDPOINT, 'PATCH', validBody));

        expect(getSeriesOwner).not.toHaveBeenCalled();
        expect(updateStory).toHaveBeenCalledWith(validBody);
      });
    });

    describe('저장 중 DB 에러', () => {
      const body = { ...validBody, seriesId: SERIES_ID };

      it('시리즈가 가득 찼으면 409와 이유를 돌려준다', async () => {
        updateStory.mockRejectedValue(graphqlClientError('series is full'));

        const result = await toRouteResult(
          await run(jsonRequest(ENDPOINT, 'PATCH', body)),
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
        updateStory.mockRejectedValue(graphqlClientError(message));

        const result = await toRouteResult(
          await run(jsonRequest(ENDPOINT, 'PATCH', body)),
        );

        expect(result).toMatchObject({
          status: 404,
          body: { error: '시리즈를 찾을 수 없습니다.' },
        });
      });

      it('모르는 DB 에러는 500으로 둔다', async () => {
        vi.spyOn(console, 'error').mockImplementation(() => {});
        updateStory.mockRejectedValue(graphqlClientError('permission denied'));

        const result = await toRouteResult(
          await run(jsonRequest(ENDPOINT, 'PATCH', body)),
        );

        expect(result).toMatchObject({
          status: 500,
          body: {
            error: '서버에서 문제가 발생했습니다. 잠시 후 다시 시도해주세요.',
          },
        });
      });
    });

    it('수정 결과가 없으면 500', async () => {
      updateStory.mockResolvedValue(null);

      const result = await toRouteResult(
        await run(jsonRequest(ENDPOINT, 'PATCH', validBody)),
      );

      expect(result).toMatchObject({
        status: 500,
        body: { error: '스토리 수정에 실패했습니다.' },
      });
    });
  });
});
