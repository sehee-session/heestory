import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRoutesStub } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { fetcher } from '~/shared/api/fetcher';
import { createQueryWrapper } from '~/shared/config/test-utils';
import { toast } from '~/shared/lib/toast';

import { DeleteSeriesButton } from './delete-series-button';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { delete: vi.fn() },
}));

vi.mock('~/shared/lib/toast', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

// 삭제 뒤 loader를 다시 부르는지(목록 새로고침) 세려고 loader를 둔다
const renderButton = () => {
  const loader = vi.fn(() => null);
  const { Wrapper } = createQueryWrapper();
  const Stub = createRoutesStub([
    {
      path: '/users/:username/series',
      loader,
      Component: () => <DeleteSeriesButton id="se1" title="회고록" />,
    },
  ]);

  render(
    <Wrapper>
      <Stub initialEntries={['/users/hee/series']} />
    </Wrapper>,
  );

  return { loader, user: userEvent.setup() };
};

const openDialog = async (user: ReturnType<typeof userEvent.setup>) => {
  await user.click(await screen.findByRole('button', { name: '삭제' }));

  return screen.findByRole('alertdialog');
};

describe('DeleteSeriesButton', () => {
  afterEach(() => {
    vi.mocked(fetcher.delete).mockReset();
    vi.mocked(toast.success).mockClear();
  });

  it('확인 창에 시리즈 제목과 글은 남는다는 안내를 보여준다', async () => {
    const { user } = renderButton();

    const dialog = await openDialog(user);

    expect(dialog).toHaveTextContent('시리즈 삭제');
    expect(dialog).toHaveTextContent("'회고록' 시리즈를 삭제할까요?");
    expect(dialog).toHaveTextContent('시리즈를 지워도 글은 남아요.');
  });

  it('취소하면 삭제하지 않는다', async () => {
    const { user } = renderButton();

    await openDialog(user);
    await user.click(screen.getByRole('button', { name: '취소' }));

    await waitFor(() =>
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument(),
    );
    expect(fetcher.delete).not.toHaveBeenCalled();
  });

  it('확인하면 삭제하고 토스트를 띄운 뒤 목록을 다시 불러온다', async () => {
    vi.mocked(fetcher.delete).mockResolvedValue({ seriesId: 'se1' });
    const { loader, user } = renderButton();

    await openDialog(user);
    const loadsBefore = loader.mock.calls.length;
    await user.click(screen.getByRole('button', { name: '시리즈 삭제' }));

    await waitFor(() =>
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument(),
    );
    expect(fetcher.delete).toHaveBeenCalledWith('/api/series/se1');
    expect(toast.success).toHaveBeenCalledWith('시리즈가 삭제되었습니다.');
    expect(loader.mock.calls.length).toBeGreaterThan(loadsBefore);
  });

  it('삭제에 실패하면 확인 창을 열어 둬서 다시 시도할 수 있다', async () => {
    vi.mocked(fetcher.delete).mockRejectedValue(new Error('삭제 실패'));
    const { user } = renderButton();

    await openDialog(user);
    await user.click(screen.getByRole('button', { name: '시리즈 삭제' }));

    await waitFor(() =>
      expect(screen.getByRole('button', { name: '시리즈 삭제' })).toBeEnabled(),
    );
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    expect(toast.success).not.toHaveBeenCalled();
  });
});
