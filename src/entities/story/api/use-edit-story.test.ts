import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { fetcher } from '~/shared/api/fetcher';
import { createQueryWrapper } from '~/shared/config/test-utils';

import { useEditStory } from './use-edit-story';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { patch: vi.fn() },
}));

const renderMutation = <T>(hook: () => T) => {
  const { Wrapper } = createQueryWrapper();

  return renderHook(hook, { wrapper: Wrapper });
};

describe('useEditStory', () => {
  beforeEach(() => {
    vi.mocked(fetcher.patch).mockReset();
  });

  it('useEditStory는 /api/stories/:id로 PATCH한다', async () => {
    vi.mocked(fetcher.patch).mockResolvedValue({ storyId: 's1' });
    const input = { id: 's1', title: 't', content: 'c', userKey: 'u1' };
    const { result } = renderMutation(() => useEditStory());

    await result.current.mutateAsync(input);

    expect(fetcher.patch).toHaveBeenCalledWith('/api/stories/s1', input);
  });
});
