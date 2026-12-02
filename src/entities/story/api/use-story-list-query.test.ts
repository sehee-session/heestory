import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { fetcher } from '~/shared/api/fetcher';
import { createQueryWrapper } from '~/shared/config/test-utils';

import type { StoryResponse } from '../model/response';
import { useStoryListQuery } from './use-story-list-query';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { get: vi.fn() },
}));

const storyResponse = (id: string): StoryResponse => ({
  id,
  thumbnail_url: null,
  title: `title ${id}`,
  summary: '',
  content: '',
  user_key: 'u1',
  user_profiles: null,
  created_at: '2026-01-01T00:00:00.000Z',
  updated_at: '2026-01-01T00:00:00.000Z',
});

const page = (
  ids: string[],
  nextCursor: string | null,
  hasNextPage: boolean,
) => ({ stories: ids.map(storyResponse), nextCursor, hasNextPage });

const lastParams = () =>
  Object.fromEntries(
    (vi.mocked(fetcher.get).mock.lastCall?.[1] as URLSearchParams).entries(),
  );

const renderQuery = (userKey?: string) => {
  const { Wrapper, queryClient } = createQueryWrapper();
  const view = renderHook(() => useStoryListQuery({ userKey }), {
    wrapper: Wrapper,
  });

  return { ...view, queryClient };
};

describe('useStoryListQuery', () => {
  beforeEach(() => {
    vi.mocked(fetcher.get).mockReset();
  });

  it('첫 페이지를 10개씩 요청하고 응답을 Story 엔티티로 바꾼다', async () => {
    vi.mocked(fetcher.get).mockResolvedValue(page(['1', '2'], 'c2', true));

    const { result } = renderQuery();

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(fetcher.get).toHaveBeenCalledWith(
      '/api/stories/list',
      expect.any(URLSearchParams),
    );
    expect(lastParams()).toEqual({ first: '10' });

    const [story] = result.current.data!.pages[0].stories;
    expect(story).toMatchObject({ id: '1', title: 'title 1', userKey: 'u1' });
    expect(story.createdAt).toEqual(new Date('2026-01-01T00:00:00.000Z'));
  });

  it('userKey가 있으면 user_key 파라미터를 붙이고 쿼리 키를 구분한다', async () => {
    vi.mocked(fetcher.get).mockResolvedValue(page([], null, false));

    const { result, queryClient } = renderQuery('u1');

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(lastParams()).toEqual({ first: '10', user_key: 'u1' });
    expect(queryClient.getQueryData(['stories', 'list', 'u1'])).toBeDefined();
  });

  it('다음 페이지는 nextCursor를 after로 요청한다', async () => {
    vi.mocked(fetcher.get)
      .mockResolvedValueOnce(page(['1', '2'], 'c2', true))
      .mockResolvedValueOnce(page(['3'], null, false));

    const { result } = renderQuery();

    await waitFor(() => expect(result.current.hasNextPage).toBe(true));

    await act(() => result.current.fetchNextPage());

    await waitFor(() => expect(result.current.data!.pages).toHaveLength(2));
    expect(lastParams()).toEqual({ first: '10', after: 'c2' });
    expect(result.current.hasNextPage).toBe(false);
  });

  it('hasNextPage가 true여도 cursor가 없으면 다음 페이지가 없다', async () => {
    vi.mocked(fetcher.get).mockResolvedValue(page(['1'], null, true));

    const { result } = renderQuery();

    await waitFor(() => expect(result.current.isSuccess).toBe(true));

    expect(result.current.hasNextPage).toBe(false);
  });
});
