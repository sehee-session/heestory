import { render, screen } from '@testing-library/react';
import { createRoutesStub, Outlet } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { User } from '~/entities/user';
import { fetcher } from '~/shared/api/fetcher';
import { createQueryWrapper } from '~/shared/config/test-utils';

import UserPage from './user';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { get: vi.fn() },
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

const renderUserPage = (me: { id: string } | null) => {
  const { Wrapper } = createQueryWrapper();
  const Stub = createRoutesStub([
    {
      id: 'root',
      path: '/',
      loader: () => ({ user: me }),
      Component: () => <Outlet />,
      children: [
        {
          path: 'users/:username',
          Component: UserPage,
          loader: () => ({ user }),
        },
      ],
    },
  ]);

  render(
    <Wrapper>
      <Stub initialEntries={['/users/hee']} />
    </Wrapper>,
  );
};

describe('사용자 화면 주인 버튼', () => {
  beforeEach(() => {
    // 글 목록 요청은 이 테스트와 상관없어서 끝나지 않게 둔다
    vi.mocked(fetcher.get)
      .mockReset()
      .mockReturnValue(new Promise(() => {}));
  });

  it('주인에게는 시리즈 관리·프로필 수정 버튼을 보여준다', async () => {
    renderUserPage({ id: USER_ID });

    expect(
      await screen.findByRole('link', { name: '시리즈 관리' }),
    ).toHaveAttribute('href', '/users/hee/series');
    expect(screen.getByRole('link', { name: '프로필 수정' })).toHaveAttribute(
      'href',
      '/users/hee/edit',
    );
  });

  it.each([
    ['다른 사용자', { id: 'someone-else' }],
    ['비로그인', null],
  ])('%s에게는 시리즈 관리 버튼을 보여주지 않는다', async (_, me) => {
    renderUserPage(me);

    await screen.findByRole('heading', { name: 'hee' });

    expect(
      screen.queryByRole('link', { name: '시리즈 관리' }),
    ).not.toBeInTheDocument();
  });
});
