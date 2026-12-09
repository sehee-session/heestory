import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { fetcher } from '~/shared/api/fetcher';
import { createQueryWrapper } from '~/shared/config/test-utils';

import { useWriteStory } from './use-write-story';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { post: vi.fn() },
}));

const renderMutation = <T>(hook: () => T) => {
  const { Wrapper } = createQueryWrapper();

  return renderHook(hook, { wrapper: Wrapper });
};

describe('useWriteStory', () => {
  beforeEach(() => {
    vi.mocked(fetcher.post).mockReset();
  });

  it('useWriteStory는 /api/stories로 POST한다', async () => {
    vi.mocked(fetcher.post).mockResolvedValue({ storyId: 's1' });
    const { result } = renderMutation(() => useWriteStory());

    await expect(
      result.current.mutateAsync({ title: 't', content: 'c' }),
    ).resolves.toEqual({ storyId: 's1' });
    expect(fetcher.post).toHaveBeenCalledWith('/api/stories', {
      title: 't',
      content: 'c',
    });
  });

  it('요청이 실패하면 에러 상태가 된다', async () => {
    vi.mocked(fetcher.post).mockRejectedValue(new Error('저장 실패'));
    const { result } = renderMutation(() => useWriteStory());

    result.current.mutate({ title: 't', content: 'c' });

    await waitFor(() => expect(result.current.isError).toBe(true));
    expect(result.current.error?.message).toBe('저장 실패');
  });
});
