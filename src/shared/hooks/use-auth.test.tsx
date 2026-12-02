import { renderHook } from '@testing-library/react';
import { useRouteLoaderData } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

import { useAuth } from './use-auth';

vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router')>()),
  useRouteLoaderData: vi.fn(),
}));

const mockRootData = (data: unknown) =>
  vi.mocked(useRouteLoaderData).mockReturnValue(data as never);

describe('useAuth', () => {
  it('root loader의 user가 있으면 로그인 상태다', () => {
    const user = { id: 'u1', email: null, user_metadata: {} };
    mockRootData({ user });

    const { result } = renderHook(() => useAuth());

    expect(useRouteLoaderData).toHaveBeenCalledWith('root');
    expect(result.current.user).toBe(user);
    expect(result.current.isAuthenticated).toBe(true);
    expect(result.current.getTo('/stories/new')).toBe('/stories/new');
  });

  it('user가 없으면 getTo는 로그인 페이지를 돌려준다', () => {
    mockRootData({ user: null });

    const { result } = renderHook(() => useAuth());

    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
    expect(result.current.getTo('/stories/new')).toBe('/sign-in');
  });

  it('root 데이터가 없어도 비로그인으로 처리한다', () => {
    mockRootData(undefined);

    const { result } = renderHook(() => useAuth());

    expect(result.current.user).toBeNull();
    expect(result.current.isAuthenticated).toBe(false);
  });
});
