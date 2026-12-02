import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRoutesStub } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { fetcher } from '~/shared/api/fetcher';
import { createQueryWrapper } from '~/shared/config/test-utils';

import { SignInForm } from './sign-in-form';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { post: vi.fn() },
}));

const assign = vi.fn();

const renderSignIn = (url: string) => {
  const { Wrapper } = createQueryWrapper();
  const Stub = createRoutesStub([{ path: '/sign-in', Component: SignInForm }]);

  render(
    <Wrapper>
      <Stub initialEntries={[url]} />
    </Wrapper>,
  );
};

describe('SignInForm', () => {
  beforeEach(() => {
    // jsdom은 실제 페이지 이동을 못 하므로 location을 바꿔 끼운다
    vi.stubGlobal('location', { ...window.location, assign });
    vi.mocked(fetcher.post).mockResolvedValue({
      returnUrl: 'https://github.com/login/oauth',
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    assign.mockReset();
    vi.mocked(fetcher.post).mockReset();
  });

  it('returnTo를 담아 로그인을 요청하고 OAuth 주소로 이동한다', async () => {
    renderSignIn('/sign-in?returnTo=%2Fstories%2Fnew');

    await userEvent.click(
      await screen.findByRole('button', { name: 'GitHub로 계속하기' }),
    );

    await waitFor(() =>
      expect(assign).toHaveBeenCalledWith('https://github.com/login/oauth'),
    );
    expect(fetcher.post).toHaveBeenCalledWith('/api/auth/sign-in', {
      returnTo: '/stories/new',
    });
  });

  it('returnTo가 없으면 빈 문자열로 요청한다', async () => {
    renderSignIn('/sign-in');

    await userEvent.click(
      await screen.findByRole('button', { name: 'GitHub로 계속하기' }),
    );

    await waitFor(() => expect(assign).toHaveBeenCalled());
    expect(fetcher.post).toHaveBeenCalledWith('/api/auth/sign-in', {
      returnTo: '',
    });
  });

  it('로그인 요청이 실패하면 이동하지 않는다', async () => {
    vi.mocked(fetcher.post).mockRejectedValue(new Error('OAuth 실패'));
    renderSignIn('/sign-in');

    const button = await screen.findByRole('button', {
      name: 'GitHub로 계속하기',
    });
    await userEvent.click(button);

    await waitFor(() => expect(fetcher.post).toHaveBeenCalled());
    expect(assign).not.toHaveBeenCalled();
  });

  it('버튼 이름은 화면에 보이는 글자와 같다', async () => {
    renderSignIn('/sign-in');

    const button = await screen.findByRole('button', {
      name: 'GitHub로 계속하기',
    });
    expect(button).toHaveTextContent('GitHub로 계속하기');
    expect(button).not.toHaveAttribute('aria-label');
  });
});
