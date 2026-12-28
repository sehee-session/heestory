// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { colorModeCookie, getColorMode } from './cookie.server';

const requestWithCookie = async (value?: string) => {
  const headers = new Headers();

  if (value !== undefined) {
    const setCookie = await colorModeCookie.serialize(value);
    headers.set('Cookie', setCookie.split(';')[0]);
  }

  return new Request('https://heestory.test/', { headers });
};

describe('getColorMode', () => {
  it.each(['dark', 'light'] as const)('쿠키 값 %s 를 읽는다', async (mode) => {
    expect(await getColorMode(await requestWithCookie(mode))).toBe(mode);
  });

  it('예전에 저장한 white는 light로 읽는다', async () => {
    expect(await getColorMode(await requestWithCookie('white'))).toBe('light');
  });

  it('쿠키가 없으면 null(시스템 설정을 따름)이다', async () => {
    expect(await getColorMode(await requestWithCookie())).toBeNull();
  });

  it('알 수 없는 값이면 null이다', async () => {
    expect(await getColorMode(await requestWithCookie('blue'))).toBeNull();
  });
});
