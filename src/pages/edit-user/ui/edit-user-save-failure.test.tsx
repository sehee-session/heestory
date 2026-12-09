import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRoutesStub, Outlet } from 'react-router';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import type { User } from '~/entities/user';
import { fetcher } from '~/shared/api/fetcher';
import {
  createQueryWrapper,
  WARM_UP_TIMEOUT,
  warmUpFirstRender,
} from '~/shared/config/test-utils';
import { toast } from '~/shared/lib/toast';

import EditUserPage from './edit-user';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { get: vi.fn(), post: vi.fn(), patch: vi.fn() },
}));

vi.mock('~/shared/lib/toast', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

const USER_ID = '3f6c2a8e-5b1d-4c7a-9e2f-1a2b3c4d5e6f';

const user: User = {
  id: USER_ID,
  username: 'hee',
  avatarUrl: null,
  intro: '안녕하세요',
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-01T00:00:00.000Z'),
};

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
          path: 'users/:username/edit',
          Component: EditUserPage,
          loader: () => ({ user }),
        },
        { path: 'users/:username', Component: () => <p>이동한 페이지</p> },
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
    () => renderPage('/users/hee/edit'),
    () => screen.getByDisplayValue('안녕하세요'),
  ),
  WARM_UP_TIMEOUT,
);

describe('프로필 수정 저장 실패', () => {
  beforeEach(() => {
    vi.mocked(toast.success).mockReset();
    vi.mocked(fetcher.patch)
      .mockReset()
      .mockRejectedValue(new Error('저장 실패'));
  });

  it('이동하지 않고 다시 저장할 수 있다', async () => {
    const user = renderPage('/users/hee/edit');

    await screen.findByDisplayValue('안녕하세요');
    await user.click(saveButton());

    await expectStayed(vi.mocked(fetcher.patch));
  });
});
