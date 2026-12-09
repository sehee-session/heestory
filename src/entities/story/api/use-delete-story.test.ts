import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { fetcher } from '~/shared/api/fetcher';
import { createQueryWrapper } from '~/shared/config/test-utils';

import { useDeleteStory } from './use-delete-story';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { delete: vi.fn() },
}));

const renderMutation = <T>(hook: () => T) => {
  const { Wrapper } = createQueryWrapper();

  return renderHook(hook, { wrapper: Wrapper });
};

describe('useDeleteStory', () => {
  beforeEach(() => {
    vi.mocked(fetcher.delete).mockReset();
  });

  it('useDeleteStory는 /api/stories/:id로 DELETE한다', async () => {
    vi.mocked(fetcher.delete).mockResolvedValue({ storyId: 's1' });
    const { result } = renderMutation(() => useDeleteStory());

    await result.current.mutateAsync({ id: 's1' });

    expect(fetcher.delete).toHaveBeenCalledWith('/api/stories/s1');
  });
});
