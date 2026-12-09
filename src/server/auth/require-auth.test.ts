// @vitest-environment node
import { RouterContextProvider } from 'react-router';
import { describe, expect, it } from 'vitest';

import type { AuthUser } from '~/entities/user';
import { authUserContext } from './context.server';
import { requireAuth } from './require-auth.server';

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

describe('requireAuth', () => {
  it('로그인한 사용자면 user를 돌려준다', () => {
    const request = new Request('https://heestory.test/stories/new');

    expect(requireAuth(request, createContext(user))).toBe(user);
  });

  it('비로그인이면 현재 경로를 returnTo로 담아 로그인 페이지로 보낸다', () => {
    const request = new Request('https://heestory.test/stories/new?draft=1');

    expect(
      catchRedirect(() => requireAuth(request, createContext(null))),
    ).toEqual({
      status: 302,
      location: '/sign-in?returnTo=%2Fstories%2Fnew%3Fdraft%3D1',
    });
  });
});
