// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { colorModeCookie, getColorMode } from './cookie.server';
import { DEFAULT_COLOR_MODE } from '~/shared/constants';

const requestWithCookie = async (value?: string) => {
  const headers = new Headers();

  if (value !== undefined) {
    const setCookie = await colorModeCookie.serialize(value);
    headers.set('Cookie', setCookie.split(';')[0]);
  }

  return new Request('https://heestory.test/', { headers });
};

describe('getColorMode', () => {
  it.each(['dark', 'white'] as const)('쿠키 값 %s 를 읽는다', async (mode) => {
    expect(await getColorMode(await requestWithCookie(mode))).toBe(mode);
  });

  it('쿠키가 없으면 기본값(white)을 쓴다', async () => {
    expect(DEFAULT_COLOR_MODE).toBe('white');
    expect(await getColorMode(await requestWithCookie())).toBe('white');
  });

  it('알 수 없는 값이면 기본값을 쓴다', async () => {
    expect(await getColorMode(await requestWithCookie('blue'))).toBe('white');
  });
});
