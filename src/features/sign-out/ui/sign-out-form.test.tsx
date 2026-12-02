import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRoutesStub, Outlet } from 'react-router';
import { afterEach, describe, expect, it, vi } from 'vitest';

import type { AuthUser } from '~/server/auth/context.server';
import { fetcher } from '~/shared/api/fetcher';
import { createQueryWrapper } from '~/shared/config/test-utils';

import { SignOutForm } from './sign-out-form';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { post: vi.fn() },
}));

const user: AuthUser = { id: 'u1', email: null, user_metadata: {} };

const renderSignOut = (authUser: AuthUser | null) => {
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
        { path: 'stories', Component: () => <SignOutForm /> },
        { path: 'goodbye', Component: () => <p>로그아웃 완료</p> },
      ],
    },
  ]);

  return render(
    <Wrapper>
      <Stub initialEntries={['/stories']} />
    </Wrapper>,
  );
};

describe('SignOutForm', () => {
  afterEach(() => {
    vi.mocked(fetcher.post).mockReset();
  });

  it('비로그인이면 아무것도 보여주지 않는다', async () => {
    renderSignOut(null);

    // loader가 끝나 화면이 그려진 뒤에 확인한다
    await screen.findByText('loaded');

    expect(
      screen.queryByRole('button', { name: '로그아웃' }),
    ).not.toBeInTheDocument();
  });

  it('로그아웃하면 응답의 returnUrl로 이동한다', async () => {
    vi.mocked(fetcher.post).mockResolvedValue({ returnUrl: '/goodbye' });
    renderSignOut(user);

    await userEvent.click(
      await screen.findByRole('button', { name: '로그아웃' }),
    );

    expect(await screen.findByText('로그아웃 완료')).toBeInTheDocument();
    expect(fetcher.post).toHaveBeenCalledWith('/api/auth/sign-out');
  });

  it('요청 중에는 버튼을 막는다', async () => {
    vi.mocked(fetcher.post).mockReturnValue(new Promise(() => {}));
    renderSignOut(user);

    const button = await screen.findByRole('button', { name: '로그아웃' });
    await userEvent.click(button);

    expect(button).toBeDisabled();
  });

  it('로그아웃에 실패하면 이동하지 않고 버튼을 다시 풀어 준다', async () => {
    vi.mocked(fetcher.post).mockRejectedValue(new Error('로그아웃 실패'));
    renderSignOut(user);

    const button = await screen.findByRole('button', { name: '로그아웃' });
    await userEvent.click(button);

    await waitFor(() => expect(button).toBeEnabled());
    expect(screen.queryByText('로그아웃 완료')).not.toBeInTheDocument();
  });
});
