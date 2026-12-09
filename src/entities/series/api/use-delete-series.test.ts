import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { fetcher } from '~/shared/api/fetcher';
import { createQueryWrapper } from '~/shared/config/test-utils';

import { useDeleteSeries } from './use-delete-series';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { delete: vi.fn() },
}));

const renderMutation = <T>(hook: () => T) => {
  const { Wrapper } = createQueryWrapper();

  return renderHook(hook, { wrapper: Wrapper });
};

describe('useDeleteSeries', () => {
  beforeEach(() => {
    vi.mocked(fetcher.delete).mockReset();
  });

  it('useDeleteSeries는 /api/series/:id로 DELETE한다', async () => {
    vi.mocked(fetcher.delete).mockResolvedValue({ seriesId: 'se1' });
    const { result } = renderMutation(() => useDeleteSeries());

    await result.current.mutateAsync({ id: 'se1' });

    expect(fetcher.delete).toHaveBeenCalledWith('/api/series/se1');
  });

  it('요청이 실패하면 에러 상태가 된다', async () => {
    vi.mocked(fetcher.delete).mockRejectedValue(new Error('삭제 실패'));
    const { result } = renderMutation(() => useDeleteSeries());

    result.current.mutate({ id: 'se1' });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error?.message).toBe('삭제 실패');
  });
});
