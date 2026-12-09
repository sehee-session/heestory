import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { fetcher } from '~/shared/api/fetcher';
import { createQueryWrapper } from '~/shared/config/test-utils';
import { toast } from '~/shared/lib/toast';

import { useWriteStoryForm } from './use-write-story-form';

const navigate = vi.fn();

vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router')>()),
  useNavigate: () => navigate,
}));

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { post: vi.fn() },
}));

vi.mock('~/shared/lib/toast', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

describe('useWriteStoryForm', () => {
  beforeEach(() => {
    navigate.mockReset();
    vi.mocked(fetcher.post).mockReset();
    vi.mocked(toast.success).mockReset();
  });

  it('제목·본문을 다듬어 저장하고, 성공하면 토스트를 띄운 뒤 새 글로 이동한다', async () => {
    vi.mocked(fetcher.post).mockResolvedValue({ storyId: 's1' });
    const { Wrapper } = createQueryWrapper();
    const { result } = renderHook(() => useWriteStoryForm(), {
      wrapper: Wrapper,
    });

    act(() => {
      result.current.form.setFieldValue('title', '  제목  ');
      result.current.form.setFieldValue('content', '\n본문\n');
    });
    await act(() => result.current.form.handleSubmit());

    expect(fetcher.post).toHaveBeenCalledWith('/api/stories', {
      title: '제목',
      content: '본문',
      thumbnailUrl: null,
      seriesId: null,
    });
    await waitFor(() => expect(navigate).toHaveBeenCalledWith('/stories/s1'));
    expect(toast.success).toHaveBeenCalledWith('스토리가 저장되었습니다.');
  });
});
