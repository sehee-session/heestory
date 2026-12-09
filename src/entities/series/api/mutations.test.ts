import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { fetcher } from '~/shared/api/fetcher';
import { createQueryWrapper } from '~/shared/config/test-utils';

import { useCreateSeries } from './use-create-series';
import { useEditSeries } from './use-edit-series';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { post: vi.fn(), patch: vi.fn() },
}));

const renderMutation = <T>(hook: () => T) => {
  const { Wrapper } = createQueryWrapper();

  return renderHook(hook, { wrapper: Wrapper });
};

describe('series mutations', () => {
  beforeEach(() => {
    vi.mocked(fetcher.post).mockReset();
    vi.mocked(fetcher.patch).mockReset();
  });

  it('useCreateSeries는 /api/series로 POST한다', async () => {
    vi.mocked(fetcher.post).mockResolvedValue({ seriesId: 'se1' });
    const input = { title: '회고록', thumbnailUrl: null };
    const { result } = renderMutation(() => useCreateSeries());

    await expect(result.current.mutateAsync(input)).resolves.toEqual({
      seriesId: 'se1',
    });
    expect(fetcher.post).toHaveBeenCalledWith('/api/series', input);
  });

  it('useEditSeries는 /api/series/:id로 PATCH하고 id는 body에 넣지 않는다', async () => {
    vi.mocked(fetcher.patch).mockResolvedValue({ seriesId: 'se1' });
    const { result } = renderMutation(() => useEditSeries());

    await result.current.mutateAsync({
      id: 'se1',
      title: '새 제목',
      thumbnailUrl: null,
    });

    expect(fetcher.patch).toHaveBeenCalledWith('/api/series/se1', {
      title: '새 제목',
      thumbnailUrl: null,
    });
  });
});
