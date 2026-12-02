// @vitest-environment node
import { RouterContextProvider } from 'react-router';
import { describe, expect, it } from 'vitest';

import type { AuthUser } from '~/entities/auth';
import { authUserContext } from './context.server';
import { requireGuest } from './require-guest.server';

const user: AuthUser = {
  id: 'u1',
  email: 'test@example.com',
  user_metadata: { user_name: 'hee' },
};

const createContext = (authUser: AuthUser | null) => {
  const context = new RouterContextProvider();
  context.set(authUserContext, authUser);

  return context;
};

const catchRedirect = (fn: () => unknown) => {
  try {
    fn();
  } catch (error) {
    if (error instanceof Response) {
      return { status: error.status, location: error.headers.get('Location') };
    }

    throw error;
  }

  throw new Error('redirect가 발생하지 않았습니다.');
};

describe('requireGuest', () => {
  it('비로그인이면 통과한다', () => {
    const request = new Request('https://heestory.test/sign-in');

    expect(requireGuest(request, createContext(null))).toBeUndefined();
  });

  it('로그인 상태에서 returnTo가 없으면 홈으로 보낸다', () => {
    const request = new Request('https://heestory.test/sign-in');

    expect(
      catchRedirect(() => requireGuest(request, createContext(user))),
    ).toEqual({
      status: 302,
      location: '/',
    });
  });

  it('같은 origin의 returnTo로 보낸다 (쿼리·해시 포함)', () => {
    const returnTo = encodeURIComponent('/stories/1?tab=a#top');
    const request = new Request(
      `https://heestory.test/sign-in?returnTo=${returnTo}`,
    );

    expect(
      catchRedirect(() => requireGuest(request, createContext(user))).location,
    ).toBe('/stories/1?tab=a#top');
  });

  it.each([
    'https://evil.test/phish',
    '//evil.test/phish',
    '/\\evil.test/phish',
    '/stories\nnew',
  ])('안전하지 않은 returnTo(%j)는 무시하고 홈으로 보낸다', (returnTo) => {
    const request = new Request(
      `https://heestory.test/sign-in?returnTo=${encodeURIComponent(returnTo)}`,
    );

    expect(
      catchRedirect(() => requireGuest(request, createContext(user))).location,
    ).toBe('/');
  });
});
