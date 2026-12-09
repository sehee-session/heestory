import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { fetcher } from '~/shared/api/fetcher';
import { createQueryWrapper } from '~/shared/config/test-utils';

import { useSignOut } from './use-sign-out';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { post: vi.fn() },
}));

const renderMutation = <T>(hook: () => T) => {
  const { Wrapper } = createQueryWrapper();

  return renderHook(hook, { wrapper: Wrapper });
};

describe('useSignOut', () => {
  beforeEach(() => {
    vi.mocked(fetcher.post).mockReset();
  });

  it('useSignOut은 body 없이 로그아웃 API를 호출한다', async () => {
    vi.mocked(fetcher.post).mockResolvedValue({ returnUrl: '/' });
    const { result } = renderMutation(() => useSignOut());

    await result.current.mutateAsync();

    expect(fetcher.post).toHaveBeenCalledWith('/api/auth/sign-out');
  });
});
