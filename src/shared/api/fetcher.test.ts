// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { fetcher } from './fetcher';

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });

const fetchMock = vi.fn<typeof fetch>();

const lastCall = () => {
  const [url, init] = fetchMock.mock.lastCall ?? [];

  return { url, init: init as RequestInit & { headers: Headers } };
};

describe('fetcher', () => {
  beforeEach(() => {
    fetchMock.mockReset();
    fetchMock.mockImplementation(async () => json({ ok: true }));
    vi.spyOn(globalThis, 'fetch').mockImplementation(fetchMock);
  });

  describe('get', () => {
    it('searchParams를 쿼리스트링으로 붙여 GET 요청한다', async () => {
      const result = await fetcher.get<{ ok: boolean }>(
        '/api/stories',
        new URLSearchParams({ page: '2', q: 'a b' }),
      );

      expect(result).toEqual({ ok: true });
      expect(lastCall().url).toBe('/api/stories?page=2&q=a+b');
      expect(lastCall().init.method).toBe('GET');
    });

    it('쿼리가 비어 있으면 ?를 붙이지 않는다', async () => {
      await fetcher.get('/api/stories', new URLSearchParams());

      expect(lastCall().url).toBe('/api/stories');
    });
  });

  describe('body가 있는 요청', () => {
    it.each(['post', 'patch', 'put', 'delete'] as const)(
      '%s 는 body를 JSON으로 보낸다',
      async (method) => {
        await fetcher[method]('/api/stories', { title: 'hi' });

        const { init } = lastCall();
        expect(init.method).toBe(method.toUpperCase());
        expect(init.body).toBe('{"title":"hi"}');
        expect(init.headers.get('Content-Type')).toBe('application/json');
      },
    );

    it('body가 없으면 Content-Type과 body를 넣지 않는다', async () => {
      await fetcher.post('/api/auth/sign-out');

      const { init } = lastCall();
      expect(init.body).toBeUndefined();
      expect(init.headers.has('Content-Type')).toBe(false);
    });

    it('init으로 받은 헤더를 유지한다', async () => {
      await fetcher.patch(
        '/api/users/u1',
        { intro: 'hi' },
        { headers: { 'X-Custom': '1' } },
      );

      const { init } = lastCall();
      expect(init.headers.get('X-Custom')).toBe('1');
      expect(init.headers.get('Content-Type')).toBe('application/json');
    });
  });

  it('FormData는 그대로 보내고 Content-Type은 브라우저에 맡긴다', async () => {
    const body = new FormData();
    body.set('file', new File(['x'], 'a.png', { type: 'image/png' }));

    await fetcher.post('/api/images', body, {
      headers: { 'X-Custom': '1' },
    });

    const { init } = lastCall();
    expect(init.method).toBe('POST');
    expect(init.body).toBe(body);
    expect(init.headers.has('Content-Type')).toBe(false);
    expect(init.headers.get('X-Custom')).toBe('1');
  });

  it('FormData는 호출하는 쪽이 넘긴 Content-Type도 지운다', async () => {
    const body = new FormData();

    await fetcher.post('/api/images', body, {
      headers: { 'Content-Type': 'application/json' },
    });

    expect(lastCall().init.headers.has('Content-Type')).toBe(false);
  });

  it('204 응답은 undefined를 돌려준다', async () => {
    fetchMock.mockImplementation(
      async () => new Response(null, { status: 204 }),
    );

    await expect(fetcher.delete('/api/stories/1')).resolves.toBeUndefined();
  });

  it('실패 응답의 error 메시지로 에러를 던진다', async () => {
    fetchMock.mockImplementation(async () => json({ error: '권한 없음' }, 403));

    await expect(fetcher.get('/api/stories')).rejects.toThrow('권한 없음');
  });

  it.each([401, 403, 500])(
    '실패 응답의 상태 코드 %i를 에러에 담는다',
    async (status) => {
      fetchMock.mockImplementation(async () => json({ error: '실패' }, status));

      await expect(fetcher.delete('/api/stories/1')).rejects.toMatchObject({
        name: 'ApiError',
        message: '실패',
        status,
      });
    },
  );

  it('error 메시지가 없으면 Request failed로 던진다', async () => {
    fetchMock.mockImplementation(async () => json({ message: 'x' }, 500));

    await expect(fetcher.get('/api/stories')).rejects.toThrow('Request failed');
  });

  it('실패 응답이 JSON이 아니어도 Request failed로 던진다', async () => {
    fetchMock.mockImplementation(
      async () => new Response('Unexpected Server Error', { status: 500 }),
    );

    await expect(fetcher.get('/api/stories')).rejects.toThrow('Request failed');
  });

  it('성공 응답이 JSON이 아니면 에러를 던진다', async () => {
    fetchMock.mockImplementation(async () => new Response('not json'));

    await expect(fetcher.get('/api/stories')).rejects.toThrow();
  });
});
