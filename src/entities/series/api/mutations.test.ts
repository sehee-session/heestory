import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { fetcher } from '~/shared/api/fetcher';
import { createQueryWrapper } from '~/shared/config/test-utils';

import { useCreateSeries } from './use-create-series';
import { useDeleteSeries } from './use-delete-series';
import { useEditSeries } from './use-edit-series';
import { useReorderSeries } from './use-reorder-series';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { post: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}));

const renderMutation = <T>(hook: () => T) => {
  const { Wrapper } = createQueryWrapper();

  return renderHook(hook, { wrapper: Wrapper });
};

describe('series mutations', () => {
  beforeEach(() => {
    vi.mocked(fetcher.post).mockReset();
    vi.mocked(fetcher.patch).mockReset();
    vi.mocked(fetcher.delete).mockReset();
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

  // id는 주소에만 쓰고, 서버 스키마에 없는 값이라 body에는 넣지 않는다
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

  it('useDeleteSeries는 /api/series/:id로 DELETE한다', async () => {
    vi.mocked(fetcher.delete).mockResolvedValue({ seriesId: 'se1' });
    const { result } = renderMutation(() => useDeleteSeries());

    await result.current.mutateAsync({ id: 'se1' });

    expect(fetcher.delete).toHaveBeenCalledWith('/api/series/se1');
  });

  it('useReorderSeries는 /api/series/:id/order로 새 순서의 글 id만 보낸다', async () => {
    vi.mocked(fetcher.patch).mockResolvedValue({ seriesId: 'se1' });
    const { result } = renderMutation(() => useReorderSeries());

    await result.current.mutateAsync({ id: 'se1', storyIds: ['s2', 's1'] });

    expect(fetcher.patch).toHaveBeenCalledWith('/api/series/se1/order', {
      storyIds: ['s2', 's1'],
    });
  });

  it('요청이 실패하면 에러 상태가 된다', async () => {
    vi.mocked(fetcher.delete).mockRejectedValue(new Error('삭제 실패'));
    const { result } = renderMutation(() => useDeleteSeries());

    result.current.mutate({ id: 'se1' });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error?.message).toBe('삭제 실패');
  });
});
