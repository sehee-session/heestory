import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { fetcher } from '~/shared/api/fetcher';
import { createQueryWrapper } from '~/shared/config/test-utils';

import { useSignIn } from './use-sign-in';
import { useSignOut } from './use-sign-out';
import { useWithdrawal } from './use-withdrawal';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { post: vi.fn(), delete: vi.fn() },
}));

const renderMutation = <T>(hook: () => T) => {
  const { Wrapper } = createQueryWrapper();

  return renderHook(hook, { wrapper: Wrapper });
};

describe('auth mutations', () => {
  beforeEach(() => {
    vi.mocked(fetcher.post).mockReset();
    vi.mocked(fetcher.delete).mockReset();
  });

  it('useSignIn은 returnTo를 담아 로그인 API를 호출한다', async () => {
    vi.mocked(fetcher.post).mockResolvedValue({ returnUrl: 'https://oauth' });
    const { result } = renderMutation(() => useSignIn());

    await expect(
      result.current.mutateAsync({ returnTo: '/stories/new' }),
    ).resolves.toEqual({ returnUrl: 'https://oauth' });
    expect(fetcher.post).toHaveBeenCalledWith('/api/auth/sign-in', {
      returnTo: '/stories/new',
    });
  });

  it('useSignOut은 body 없이 로그아웃 API를 호출한다', async () => {
    vi.mocked(fetcher.post).mockResolvedValue({ returnUrl: '/' });
    const { result } = renderMutation(() => useSignOut());

    await result.current.mutateAsync();

    expect(fetcher.post).toHaveBeenCalledWith('/api/auth/sign-out');
  });

  it('useWithdrawal은 탈퇴 API를 DELETE로 호출한다', async () => {
    vi.mocked(fetcher.delete).mockResolvedValue(undefined);
    const { result } = renderMutation(() => useWithdrawal());

    await result.current.mutateAsync();

    expect(fetcher.delete).toHaveBeenCalledWith('/api/auth/withdrawal');
  });
});
