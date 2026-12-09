import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { fetcher } from '~/shared/api/fetcher';
import { createQueryWrapper } from '~/shared/config/test-utils';

import { useReorderSeries } from './use-reorder-series';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { patch: vi.fn() },
}));

const renderMutation = <T>(hook: () => T) => {
  const { Wrapper } = createQueryWrapper();

  return renderHook(hook, { wrapper: Wrapper });
};

describe('useReorderSeries', () => {
  beforeEach(() => {
    vi.mocked(fetcher.patch).mockReset();
  });

  it('useReorderSeries는 /api/series/:id/order로 새 순서의 글 id만 보낸다', async () => {
    vi.mocked(fetcher.patch).mockResolvedValue({ seriesId: 'se1' });
    const { result } = renderMutation(() => useReorderSeries());

    await result.current.mutateAsync({ id: 'se1', storyIds: ['s2', 's1'] });

    expect(fetcher.patch).toHaveBeenCalledWith('/api/series/se1/order', {
      storyIds: ['s2', 's1'],
    });
  });
});
