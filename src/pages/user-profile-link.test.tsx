import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRoutesStub, Outlet } from 'react-router';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import type { Story } from '~/entities/story';
import type { User } from '~/entities/user';
import {
  createQueryWrapper,
  WARM_UP_TIMEOUT,
  warmUpFirstRender,
} from '~/shared/config/test-utils';

import StoryPage from './story/ui/story';
import UserPage from './user/ui/user';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { get: vi.fn().mockResolvedValue({ stories: [] }) },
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

const story: Story = {
  id: '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d',
  thumbnailUrl: null,
  title: '글 제목',
  summary: '',
  content: '본문',
  seriesId: null,
  series: null,
  userKey: USER_ID,
  userProfiles: {
    id: USER_ID,
    username: 'hee',
    avatarUrl: null,
    intro: '안녕하세요',
  },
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
          path: 'stories/:id',
          Component: StoryPage,
          loader: () => ({ story }),
        },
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
      <Stub initialEntries={[entry]} />
    </Wrapper>,
  );

  return userEvent.setup();
};

const profileCard = async () =>
  (await screen.findByText('안녕하세요')).closest('section') as HTMLElement;

beforeAll(
  warmUpFirstRender(
    () => renderPage(`/stories/${story.id}`),
    () => screen.getByText('안녕하세요'),
  ),
  WARM_UP_TIMEOUT,
);

describe('프로필 카드 링크', () => {
  it('글 상세의 작성자 프로필을 누르면 그 사용자 페이지로 간다', async () => {
    const user = renderPage(`/stories/${story.id}`);

    const link = within(await profileCard()).getByRole('link', {
      name: 'hee',
    });
    expect(link).toHaveAttribute('href', '/users/hee');

    await user.click(link);

    expect(
      await screen.findByRole('heading', { level: 1, name: 'hee의 글' }),
    ).toBeInTheDocument();
  });

  it('사용자 페이지의 프로필은 자기 페이지라 링크가 없다', async () => {
    renderPage('/users/hee');

    expect(
      within(await profileCard()).queryByRole('link'),
    ).not.toBeInTheDocument();
  });
});
