import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Story } from '~/entities/story';
import { fetcher } from '~/shared/api/fetcher';
import { createQueryWrapper } from '~/shared/config/test-utils';
import { toast } from '~/shared/lib/toast';

import { useEditStoryForm } from './use-edit-story-form';

const navigate = vi.fn();

vi.mock('react-router', async (importOriginal) => ({
  ...(await importOriginal<typeof import('react-router')>()),
  useNavigate: () => navigate,
}));

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { patch: vi.fn() },
}));

vi.mock('~/shared/lib/toast', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

const story = {
  id: 's1',
  title: '제목',
  content: '본문',
  thumbnailUrl: 'https://img/old.png',
  seriesId: 'se1',
} as Story;

const renderForm = () => {
  const { Wrapper } = createQueryWrapper();

  return renderHook(() => useEditStoryForm({ story, userId: 'u1' }), {
    wrapper: Wrapper,
  });
};

describe('useEditStoryForm', () => {
  beforeEach(() => {
    navigate.mockReset();
    vi.mocked(fetcher.patch).mockReset();
    vi.mocked(fetcher.patch).mockResolvedValue({ storyId: 's1' });
    vi.mocked(toast.success).mockReset();
  });

  it('다듬은 값과 userKey로 저장하고, 성공하면 토스트를 띄운 뒤 글로 이동한다', async () => {
    const { result } = renderForm();

    act(() => {
      result.current.form.setFieldValue('title', '  새 제목  ');
    });
    await act(() => result.current.form.handleSubmit());

    expect(fetcher.patch).toHaveBeenCalledWith('/api/stories/s1', {
      id: 's1',
      title: '새 제목',
      content: '본문',
      userKey: 'u1',
    });
    await waitFor(() => expect(navigate).toHaveBeenCalledWith('/stories/s1'));
    expect(toast.success).toHaveBeenCalledWith('스토리가 수정되었습니다.');
  });

  it('썸네일·시리즈를 바꿨을 때만 보낸다', async () => {
    const { result } = renderForm();

    act(() => {
      result.current.form.setFieldValue('thumbnailUrl', null);
      result.current.form.setFieldValue('seriesId', 'se2');
    });
    await act(() => result.current.form.handleSubmit());

    expect(fetcher.patch).toHaveBeenCalledWith('/api/stories/s1', {
      id: 's1',
      title: '제목',
      content: '본문',
      thumbnailUrl: null,
      seriesId: 'se2',
      userKey: 'u1',
    });
  });
});
