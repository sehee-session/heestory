import { act, renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { fetcher } from '~/shared/api/fetcher';
import { createQueryWrapper } from '~/shared/config/test-utils';
import { toast } from '~/shared/lib/toast';

import { useEditUserIntroForm } from './use-edit-user-intro-form';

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

describe('useEditUserIntroForm', () => {
  beforeEach(() => {
    navigate.mockReset();
    vi.mocked(fetcher.patch).mockReset();
    vi.mocked(toast.success).mockReset();
  });

  it('현재 자기소개로 시작한다', () => {
    const { Wrapper } = createQueryWrapper();
    const { result } = renderHook(
      () => useEditUserIntroForm({ id: 'u1', intro: '안녕하세요' }),
      { wrapper: Wrapper },
    );

    expect(result.current.form.state.values.intro).toBe('안녕하세요');
  });

  it('저장하면 토스트를 띄우고 응답의 username 프로필로 이동한다', async () => {
    vi.mocked(fetcher.patch).mockResolvedValue({ username: 'hee' });
    const { Wrapper } = createQueryWrapper();
    const { result } = renderHook(
      () => useEditUserIntroForm({ id: 'u1', intro: '' }),
      { wrapper: Wrapper },
    );

    act(() => {
      result.current.form.setFieldValue('intro', '반갑습니다');
    });
    await act(() => result.current.form.handleSubmit());

    expect(fetcher.patch).toHaveBeenCalledWith('/api/users/u1', {
      intro: '반갑습니다',
    });
    await waitFor(() => expect(navigate).toHaveBeenCalledWith('/users/hee'));
    expect(toast.success).toHaveBeenCalledWith('유저 정보가 수정되었습니다');
  });
});
