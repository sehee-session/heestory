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
import { toast } from '@sehee-design/react';

import WriteStoryPage from './write-story';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { get: vi.fn(), post: vi.fn(), patch: vi.fn() },
}));

vi.mock('@sehee-design/react', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@sehee-design/react')>()),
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

const expectStayed = async (request: ReturnType<typeof vi.fn>) => {
  await waitFor(() => expect(request).toHaveBeenCalled());
  await waitFor(() => expect(saveButton()).toBeEnabled());
  expect(screen.queryByText('이동한 페이지')).not.toBeInTheDocument();
  expect(toast.success).not.toHaveBeenCalled();
};

beforeAll(
  warmUpFirstRender(
    () => renderPage('/stories/new'),
    () => screen.getByPlaceholderText('제목'),
  ),
  WARM_UP_TIMEOUT,
);

describe('글쓰기 저장 실패', () => {
  beforeEach(() => {
    vi.mocked(toast.success).mockReset();
    vi.mocked(fetcher.post)
      .mockReset()
      .mockRejectedValue(new Error('저장 실패'));
  });

  it('이동하지 않고 다시 저장할 수 있다', async () => {
    const user = renderPage('/stories/new');

    await user.type(await screen.findByPlaceholderText('제목'), '새 글');
    await user.type(screen.getByPlaceholderText('이야기를 들려주세요'), '본문');
    await user.click(saveButton());

    await expectStayed(vi.mocked(fetcher.post));
  });
});
