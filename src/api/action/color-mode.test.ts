// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { colorModeCookie } from '~/server/color-mode/cookie.server';
import {
  createTestContext,
  routeArgs,
  toRouteResult,
} from '~/server/route-test-utils';

import { action } from './color-mode';

const run = (mode?: string) => {
  const body = new FormData();

  if (mode !== undefined) body.set('mode', mode);

  return action(
    routeArgs({
      request: new Request('https://heestory.test/color-mode', {
        method: 'PATCH',
        body,
      }),
      context: createTestContext(),
    }),
  );
};

describe('PATCH /color-mode', () => {
  it.each(['dark', 'light'])('%s 모드를 쿠키에 저장한다', async (mode) => {
    const result = await toRouteResult(await run(mode));

    expect(result).toMatchObject({
      status: 200,
      body: { success: true, mode },
    });

    const setCookie = result.headers.get('Set-Cookie')!;
    expect(await colorModeCookie.parse(setCookie.split(';')[0])).toBe(mode);
    expect(setCookie).toMatch(/HttpOnly/i);
    expect(setCookie).toMatch(/SameSite=Lax/i);
  });

  it('system이면 저장한 쿠키를 만료시킨다', async () => {
    const result = await toRouteResult(await run('system'));

    expect(result).toMatchObject({
      status: 200,
      body: { success: true, mode: 'system' },
    });
    expect(result.headers.get('Set-Cookie')).toMatch(/Max-Age=0/i);
  });

  it.each([undefined, 'blue', ''])(
    '잘못된 모드(%j)는 400이고 쿠키를 굽지 않는다',
    async (mode) => {
      const result = await toRouteResult(await run(mode));

      expect(result).toMatchObject({
        status: 400,
        body: { error: '색상 모드 변경에 실패했습니다.' },
      });
      expect(result.headers.has('Set-Cookie')).toBe(false);
    },
  );

  it('PATCH가 아니면 405와 Allow 헤더를 돌려준다', async () => {
    const result = await toRouteResult(
      await action(
        routeArgs({
          request: new Request('https://heestory.test/color-mode', {
            method: 'PUT',
          }),
          context: createTestContext(),
        }),
      ),
    );

    expect(result).toMatchObject({
      status: 405,
      body: { error: '허용되지 않은 요청 방식입니다.' },
    });
    expect(result.headers.get('Allow')).toBe('PATCH');
  });
});
