// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createUserRepository } from '~/entities/user';
import {
  createSupabaseMock,
  createTestContext,
  routeArgs,
  TEST_ENV,
  toRouteResult,
  type SupabaseMock,
} from '~/shared/config/route-test-utils';

import { loader } from './callback';

vi.mock('~/entities/user', async (importOriginal) => ({
  ...(await importOriginal<typeof import('~/entities/user')>()),
  createUserRepository: vi.fn(),
}));

const syncUserProfile = vi.fn();

let supabase: SupabaseMock | null;

const run = (query: string) =>
  loader(
    routeArgs({
      request: new Request(`https://heestory.test/api/auth/callback${query}`),
      context: createTestContext({ supabase }),
    }),
  );

const location = async (query: string) =>
  (await toRouteResult(await run(query))).headers.get('Location');

const sessionResponse = {
  data: {
    user: { user_metadata: { user_name: 'hee', avatar_url: 'https://a' } },
    session: { access_token: 'access-token' },
  },
  error: null,
};

describe('GET /api/auth/callback', () => {
  beforeEach(() => {
    supabase = createSupabaseMock();
    supabase.auth.exchangeCodeForSession.mockResolvedValue(sessionResponse);
    syncUserProfile.mockReset().mockResolvedValue(undefined);
    vi.mocked(createUserRepository).mockReturnValue({
      syncUserProfile,
    } as unknown as ReturnType<typeof createUserRepository>);
  });

  it('code로 세션을 만들고 프로필을 동기화한 뒤 returnTo로 보낸다', async () => {
    const result = await toRouteResult(
      await run('?code=abc&returnTo=%2Fstories%2Fnew'),
    );

    expect(result.status).toBe(302);
    expect(result.headers.get('Location')).toBe('/stories/new');
    expect(supabase!.auth.exchangeCodeForSession).toHaveBeenCalledWith('abc');
    expect(createUserRepository).toHaveBeenCalledWith({
      url: TEST_ENV.SUPABASE_URL,
      apiKey: TEST_ENV.SUPABASE_PUBLISHABLE_KEY,
      accessToken: 'access-token',
    });
    expect(syncUserProfile).toHaveBeenCalledWith({
      username: 'hee',
      avatarUrl: 'https://a',
    });
  });

  it('returnTo가 없으면 홈으로 보낸다', async () => {
    expect(await location('?code=abc')).toBe('/');
  });

  it('프로필 정보가 없으면 null로 동기화한다', async () => {
    supabase!.auth.exchangeCodeForSession.mockResolvedValue({
      ...sessionResponse,
      data: { ...sessionResponse.data, user: { user_metadata: {} } },
    });

    await run('?code=abc');

    expect(syncUserProfile).toHaveBeenCalledWith({
      username: null,
      avatarUrl: null,
    });
  });

  it('프로필 동기화에 실패해도 로그인은 이어간다', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    syncUserProfile.mockRejectedValue(new Error('graphql down'));

    expect(await location('?code=abc&returnTo=%2Fusers%2Fhee')).toBe(
      '/users/hee',
    );
  });

  it.each([
    ['//evil.test', '외부 도메인(//)'],
    ['https://evil.test', '절대 URL'],
    ['/\\evil.test', '역슬래시'],
    ['/stories\nnew', '제어 문자(줄바꿈)'],
    ['stories', '/로 시작하지 않음'],
  ])(
    '안전하지 않은 returnTo(%s, %s)는 무시하고 홈으로 보낸다',
    async (value) => {
      expect(
        await location(`?code=abc&returnTo=${encodeURIComponent(value)}`),
      ).toBe('/');
    },
  );

  describe('실패하면 로그인 페이지로 돌려보낸다', () => {
    it('code가 없으면 (returnTo 유지)', async () => {
      expect(await location('?returnTo=%2Fstories%2Fnew')).toBe(
        '/sign-in?returnTo=%2Fstories%2Fnew',
      );
      expect(supabase!.auth.exchangeCodeForSession).not.toHaveBeenCalled();
    });

    it('supabase context가 없으면', async () => {
      supabase = null;

      expect(await location('?code=abc')).toBe('/sign-in');
    });

    it.each([
      ['에러', { data: { user: null, session: null }, error: new Error('x') }],
      [
        '세션 없음',
        { data: { user: { user_metadata: {} }, session: null }, error: null },
      ],
    ])('세션 교환 결과가 %s 이면', async (_, response) => {
      supabase!.auth.exchangeCodeForSession.mockResolvedValue(response);

      expect(await location('?code=abc')).toBe('/sign-in');
      expect(syncUserProfile).not.toHaveBeenCalled();
    });

    it('안전하지 않은 returnTo는 로그인 주소에도 붙이지 않는다', async () => {
      expect(await location('?returnTo=%2F%2Fevil.test')).toBe('/sign-in');
    });
  });
});
