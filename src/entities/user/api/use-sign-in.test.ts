import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { fetcher } from '~/shared/api/fetcher';
import { createQueryWrapper } from '~/shared/config/test-utils';

import { useSignIn } from './use-sign-in';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { post: vi.fn() },
}));

const renderMutation = <T>(hook: () => T) => {
  const { Wrapper } = createQueryWrapper();

  return renderHook(hook, { wrapper: Wrapper });
};

describe('useSignIn', () => {
  beforeEach(() => {
    vi.mocked(fetcher.post).mockReset();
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
});
