import { render, screen } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

import type { AuthUser } from '~/entities/user';
import { createQueryWrapper } from '~/shared/config/test-utils';

import { SiteHeader } from './site-header';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { post: vi.fn() },
}));

const authUser: AuthUser = {
  id: 'u1',
  email: null,
  user_metadata: { user_name: 'hee', avatar_url: '' },
};

const renderHeader = (
  props: React.ComponentProps<typeof SiteHeader>,
  user: AuthUser | null = authUser,
) => {
  const { Wrapper } = createQueryWrapper();
  const Stub = createRoutesStub([
    {
      id: 'root',
      path: '/',
      loader: () => ({ user }),
      Component: () => <SiteHeader {...props} />,
    },
  ]);

  render(
    <Wrapper>
      <Stub initialEntries={['/']} />
    </Wrapper>,
  );
};

describe('SiteHeader', () => {
  it('현재 위치 텍스트와 글쓰기·로그아웃 버튼을 보여준다', async () => {
    renderHeader({ text: 'series' });

    expect(await screen.findByRole('link', { name: '글쓰기' })).toHaveAttribute(
      'href',
      '/stories/new',
    );
    expect(
      screen.getByRole('button', { name: '로그아웃' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: '홈' }).parentElement,
    ).toHaveTextContent('~/series');
  });

  it('showMyPage가 없으면 내 페이지 버튼이 없다', async () => {
    renderHeader({ text: 'series' });

    await screen.findByRole('link', { name: '글쓰기' });

    expect(
      screen.queryByRole('link', { name: '내 페이지' }),
    ).not.toBeInTheDocument();
  });

  it('showMyPage면 내 페이지 버튼을 보여준다', async () => {
    renderHeader({ text: 'stories', showMyPage: true });

    expect(
      await screen.findByRole('link', { name: '내 페이지' }),
    ).toHaveAttribute('href', '/users/hee');
  });
});
