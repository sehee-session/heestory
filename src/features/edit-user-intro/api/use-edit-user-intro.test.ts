import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { fetcher } from '~/shared/api/fetcher';
import { createQueryWrapper } from '~/shared/config/test-utils';

import { useEditUserIntro } from './use-edit-user-intro';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { patch: vi.fn() },
}));

describe('useEditUserIntro', () => {
  it('id는 경로로, intro만 body로 보낸다', async () => {
    vi.mocked(fetcher.patch).mockResolvedValue({ username: 'hee' });
    const { Wrapper } = createQueryWrapper();
    const { result } = renderHook(() => useEditUserIntro(), {
      wrapper: Wrapper,
    });

    await expect(
      result.current.mutateAsync({ id: 'u1', intro: 'hello' }),
    ).resolves.toEqual({ username: 'hee' });
    expect(fetcher.patch).toHaveBeenCalledWith('/api/users/u1', {
      intro: 'hello',
    });
  });
});
