import { render, screen } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { describe, expect, it } from 'vitest';

import { SIGN_IN_ERROR } from '~/entities/user';
import { createQueryWrapper } from '~/shared/config/test-utils';

import { Page } from './sign-in';

const renderPage = (url: string) => {
  const { Wrapper } = createQueryWrapper();
  const Stub = createRoutesStub([{ path: '/sign-in', Component: Page }]);

  render(
    <Wrapper>
      <Stub initialEntries={[url]} />
    </Wrapper>,
  );
};

describe('sign-in 페이지', () => {
  it('프로필 동기화에 실패해 돌아오면 안내한다', async () => {
    renderPage('/sign-in?error=profile');

    expect(
      await screen.findByText(SIGN_IN_ERROR.PROFILE_MESSAGE),
    ).toBeInTheDocument();
  });

  it('평소에는 안내하지 않는다', async () => {
    renderPage('/sign-in');

    expect(
      await screen.findByText('이 페이지를 이용하려면 로그인해 주세요.'),
    ).toBeInTheDocument();
  });
});
