import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRoutesStub } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { fetcher } from '~/shared/api/fetcher';
import { createQueryWrapper } from '~/shared/config/test-utils';
import { toast } from '~/shared/lib/toast';

import { DeleteStoryButton } from './delete-story-button';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { delete: vi.fn() },
}));

vi.mock('~/shared/lib/toast', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

const renderButton = () => {
  const { Wrapper } = createQueryWrapper();
  const Stub = createRoutesStub([
    { path: '/', Component: () => <p>홈</p> },
    { path: '/stories/:id', Component: () => <DeleteStoryButton id="s1" /> },
  ]);

  render(
    <Wrapper>
      <Stub initialEntries={['/stories/s1']} />
    </Wrapper>,
  );

  return userEvent.setup();
};

const openDialog = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(await screen.findByRole('button', { name: '글 삭제하기' }));

  return screen.findByRole('alertdialog');
};

describe('DeleteStoryButton', () => {
  afterEach(() => {
    vi.mocked(fetcher.delete).mockReset();
  });

  it('삭제 확인 다이얼로그를 연다', async () => {
    const user = renderButton();

    const dialog = await openDialog(user);

    expect(dialog).toHaveTextContent('글 삭제');
    expect(dialog).toHaveTextContent('정말로 이 글을 삭제하시겠습니까?');
  });

  it('취소하면 삭제하지 않는다', async () => {
    const user = renderButton();

    await openDialog(user);
    await user.click(screen.getByRole('button', { name: '취소' }));

    await waitFor(() =>
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument(),
    );
    expect(fetcher.delete).not.toHaveBeenCalled();
  });

  it('확인하면 삭제 후 토스트를 띄우고 홈으로 이동한다', async () => {
    vi.mocked(fetcher.delete).mockResolvedValue({ storyId: 's1' });
    const user = renderButton();

    await openDialog(user);
    await user.click(screen.getByRole('button', { name: '글 삭제' }));

    expect(await screen.findByText('홈')).toBeInTheDocument();
    expect(fetcher.delete).toHaveBeenCalledWith('/api/stories/s1');
    expect(toast.success).toHaveBeenCalledWith('스토리가 삭제되었습니다.');
  });
});
