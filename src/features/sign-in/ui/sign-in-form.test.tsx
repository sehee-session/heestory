import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRoutesStub } from 'react-router';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { fetcher } from '~/shared/api/fetcher';
import { createQueryWrapper } from '~/shared/config/test-utils';

import { navigateToUrl } from '../lib/navigate-to-url';
import { SignInForm } from './sign-in-form';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { post: vi.fn() },
}));

vi.mock('../lib/navigate-to-url', () => ({
  navigateToUrl: vi.fn(),
}));

const navigate = vi.mocked(navigateToUrl);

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
    vi.mocked(fetcher.post).mockResolvedValue({
      returnUrl: 'https://github.com/login/oauth',
    });
  });

  afterEach(() => {
    navigate.mockReset();
    vi.mocked(fetcher.post).mockReset();
  });

  it('returnTo를 담아 로그인을 요청하고 OAuth 주소로 이동한다', async () => {
    renderSignIn('/sign-in?returnTo=%2Fstories%2Fnew');

    await userEvent.click(
      await screen.findByRole('button', { name: 'GitHub로 계속하기' }),
    );

    await waitFor(() =>
      expect(navigate).toHaveBeenCalledWith('https://github.com/login/oauth'),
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

    await waitFor(() => expect(navigate).toHaveBeenCalled());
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
    expect(navigate).not.toHaveBeenCalled();
  });

  it('요청 중에는 버튼을 비활성화해 두 번 요청하지 않는다', async () => {
    vi.mocked(fetcher.post).mockReturnValue(new Promise(() => {}));
    renderSignIn('/sign-in');

    const button = await screen.findByRole('button', {
      name: 'GitHub로 계속하기',
    });
    await userEvent.click(button);

    await waitFor(() => expect(button).toBeDisabled());
    await userEvent.click(button);
    expect(fetcher.post).toHaveBeenCalledTimes(1);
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
