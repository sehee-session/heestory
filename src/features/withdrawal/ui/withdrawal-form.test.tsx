import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRoutesStub, Outlet } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { AuthUser } from '~/server/auth/context.server';
import { fetcher } from '~/shared/api/fetcher';
import { createQueryWrapper } from '~/shared/config/test-utils';

import { WithdrawalForm } from './withdrawal-form';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { delete: vi.fn() },
}));

const user: AuthUser = { id: 'u1', email: null, user_metadata: {} };

const renderWithdrawal = (authUser: AuthUser | null) => {
  const { Wrapper } = createQueryWrapper();
  const Stub = createRoutesStub([
    {
      id: 'root',
      path: '/',
      loader: () => ({ user: authUser }),
      Component: () => (
        <>
          <p>loaded</p>
          <Outlet />
        </>
      ),
      children: [
        { index: true, Component: () => <p>홈</p> },
        { path: 'users/hee/edit', Component: () => <WithdrawalForm /> },
      ],
    },
  ]);

  return render(
    <Wrapper>
      <Stub initialEntries={['/users/hee/edit']} />
    </Wrapper>,
  );
};

describe('WithdrawalForm', () => {
  afterEach(() => {
    vi.mocked(fetcher.delete).mockReset();
  });

  it('비로그인이면 아무것도 보여주지 않는다', async () => {
    renderWithdrawal(null);

    // loader가 끝나 화면이 그려진 뒤에 확인한다
    await screen.findByText('loaded');

    expect(
      screen.queryByRole('button', { name: '회원 탈퇴' }),
    ).not.toBeInTheDocument();
  });

  it('확인 다이얼로그에서 취소하면 탈퇴하지 않는다', async () => {
    const actor = userEvent.setup();
    renderWithdrawal(user);

    await actor.click(await screen.findByRole('button', { name: '회원 탈퇴' }));
    const dialog = await screen.findByRole('alertdialog');
    expect(dialog).toHaveTextContent('정말로 회원 탈퇴를 진행하시겠습니까?');

    await actor.click(screen.getByRole('button', { name: '취소' }));

    await waitFor(() =>
      expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument(),
    );
    expect(fetcher.delete).not.toHaveBeenCalled();
  });

  it('확인하면 탈퇴 API를 호출하고 홈으로 이동한다', async () => {
    vi.mocked(fetcher.delete).mockResolvedValue(undefined);
    const actor = userEvent.setup();
    renderWithdrawal(user);

    await actor.click(await screen.findByRole('button', { name: '회원 탈퇴' }));
    const dialog = await screen.findByRole('alertdialog');

    // 트리거와 확인 버튼 이름이 같아서 다이얼로그 안에서 찾는다
    const confirm = Array.from(dialog.querySelectorAll('button')).find(
      (button) => button.textContent === '회원 탈퇴',
    )!;
    await actor.click(confirm);

    expect(await screen.findByText('홈')).toBeInTheDocument();
    expect(fetcher.delete).toHaveBeenCalledWith('/api/auth/withdrawal');
  });

  it('탈퇴에 실패하면 이동하지 않고 다이얼로그를 유지한다', async () => {
    vi.mocked(fetcher.delete).mockRejectedValue(new Error('탈퇴 실패'));
    const actor = userEvent.setup();
    renderWithdrawal(user);

    await actor.click(await screen.findByRole('button', { name: '회원 탈퇴' }));
    const dialog = await screen.findByRole('alertdialog');
    const confirm = Array.from(dialog.querySelectorAll('button')).find(
      (button) => button.textContent === '회원 탈퇴',
    )!;
    await actor.click(confirm);

    await waitFor(() => expect(confirm).toBeEnabled());
    expect(screen.getByRole('alertdialog')).toBeInTheDocument();
    expect(screen.queryByText('홈')).not.toBeInTheDocument();
  });
});
