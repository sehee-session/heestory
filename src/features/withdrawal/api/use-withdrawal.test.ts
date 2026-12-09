import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { fetcher } from '~/shared/api/fetcher';
import { createQueryWrapper } from '~/shared/config/test-utils';

import { useWithdrawal } from './use-withdrawal';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { delete: vi.fn() },
}));

const renderMutation = <T>(hook: () => T) => {
  const { Wrapper } = createQueryWrapper();

  return renderHook(hook, { wrapper: Wrapper });
};

describe('useWithdrawal', () => {
  beforeEach(() => {
    vi.mocked(fetcher.delete).mockReset();
  });

  it('useWithdrawal은 탈퇴 API를 DELETE로 호출한다', async () => {
    vi.mocked(fetcher.delete).mockResolvedValue(undefined);
    const { result } = renderMutation(() => useWithdrawal());

    await result.current.mutateAsync();

    expect(fetcher.delete).toHaveBeenCalledWith('/api/auth/withdrawal');
  });
});
