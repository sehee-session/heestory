import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRoutesStub, Outlet } from 'react-router';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { fetcher } from '~/shared/api/fetcher';
import {
  createQueryWrapper,
  WARM_UP_TIMEOUT,
  warmUpFirstRender,
} from '~/shared/config/test-utils';

import WriteStoryPage from './write-story';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { get: vi.fn(), post: vi.fn(), patch: vi.fn() },
}));

vi.mock('~/shared/lib/toast', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

const renderPage = (entry: string) => {
  const { Wrapper } = createQueryWrapper();
  const Stub = createRoutesStub([
    {
      id: 'root',
      path: '/',
      loader: () => ({ user: null }),
      Component: () => <Outlet />,
      children: [
        {
          path: 'stories/new',
          Component: WriteStoryPage,
          loader: () => ({ user: null, series: [] }),
        },
        { path: 'stories/:id', Component: () => <p>이동한 페이지</p> },
      ],
    },
  ]);

  render(
    <Wrapper>
      <Stub initialEntries={[entry]} />
    </Wrapper>,
  );

  return userEvent.setup();
};

const saveButton = () => screen.getByRole('button', { name: '저장' });

const goHome = (user: ReturnType<typeof userEvent.setup>) =>
  user.click(screen.getByRole('link', { name: '홈' }));

beforeAll(
  warmUpFirstRender(
    () => renderPage('/stories/new'),
    () => screen.getByPlaceholderText('제목'),
  ),
  WARM_UP_TIMEOUT,
);

const writeTitle = async () => {
  const user = renderPage('/stories/new');

  await user.type(await screen.findByPlaceholderText('제목'), '새 글');

  return user;
};

describe('글쓰기 이탈 확인', () => {
  beforeEach(() => {
    vi.mocked(fetcher.post).mockReset();
  });

  it('쓰던 글이 있으면 떠나기 전에 묻는다', async () => {
    const user = await writeTitle();

    await goHome(user);

    expect(await screen.findByRole('alertdialog')).toBeInTheDocument();
  });

  it('저장에 성공하면 묻지 않고 이동한다', async () => {
    vi.mocked(fetcher.post).mockResolvedValue({ storyId: 'saved' });
    const user = await writeTitle();

    await user.click(saveButton());

    expect(await screen.findByText('이동한 페이지')).toBeInTheDocument();
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('저장에 실패하면 떠나기 전에 계속 묻는다', async () => {
    vi.mocked(fetcher.post).mockRejectedValue(new Error('저장 실패'));
    const user = await writeTitle();

    await user.click(saveButton());
    await waitFor(() => expect(fetcher.post).toHaveBeenCalled());
    await waitFor(() => expect(saveButton()).toBeEnabled());
    await goHome(user);

    expect(await screen.findByRole('alertdialog')).toBeInTheDocument();
  });
});
