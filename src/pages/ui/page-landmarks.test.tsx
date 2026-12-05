import { render, screen } from '@testing-library/react';
import { createRoutesStub, Outlet } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Story } from '~/entities/story';
import type { User } from '~/entities/user';
import { fetcher } from '~/shared/api/fetcher';
import { createQueryWrapper } from '~/shared/config/test-utils';

import EditStoryPage from './edit-story';
import EditUserPage from './edit-user';
import ManageSeriesPage from './manage-series';
import NotFoundPage from './not-found';
import StoryPage from './story';
import StoriesPage from './stories';
import UserPage from './user';
import WriteStoryPage from './write-story';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { get: vi.fn(), post: vi.fn(), patch: vi.fn() },
}));

const USER_ID = '3f6c2a8e-5b1d-4c7a-9e2f-1a2b3c4d5e6f';

const story: Story = {
  id: '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d',
  thumbnailUrl: null,
  title: '글 제목',
  summary: '',
  content: '본문',
  seriesId: null,
  userKey: USER_ID,
  userProfiles: null,
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-01T00:00:00.000Z'),
};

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
        { index: true, Component: StoriesPage },
        {
          path: 'stories/new',
          Component: WriteStoryPage,
          loader: () => ({ user: null, series: [] }),
        },
        {
          path: 'stories/:id',
          Component: StoryPage,
          loader: () => ({ story }),
        },
        {
          path: 'stories/:id/edit',
          Component: EditStoryPage,
          loader: () => ({ story, user: { id: USER_ID }, series: [] }),
        },
        {
          path: 'users/:username',
          Component: UserPage,
          loader: () => ({ user }),
        },
        {
          path: 'users/:username/edit',
          Component: EditUserPage,
          loader: () => ({ user }),
        },
        {
          path: 'users/:username/series',
          Component: ManageSeriesPage,
          loader: () => ({ seriesList: [] }),
        },
        { path: '*', Component: NotFoundPage },
      ],
    },
  ]);

  render(
    <Wrapper>
      <Stub initialEntries={[entry]} />
    </Wrapper>,
  );
};

// 화면마다 상단 영역(banner)·본문(main)·h1이 하나씩 있어야 화면 읽기 프로그램으로 이동하기 쉽다
const expectLandmarks = async (h1: string) => {
  expect(
    await screen.findByRole('heading', { level: 1, name: h1 }),
  ).toBeInTheDocument();
  expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  expect(screen.getAllByRole('main')).toHaveLength(1);
  expect(screen.getAllByRole('banner')).toHaveLength(1);
  // 상단 영역은 본문 밖에 둔다
  expect(screen.getByRole('main')).not.toContainElement(
    screen.getByRole('banner'),
  );
};

describe('페이지 구조', () => {
  beforeEach(() => {
    vi.mocked(fetcher.get)
      .mockReset()
      .mockReturnValue(new Promise(() => {}));
  });

  it.each([
    ['홈', '/', '글 목록'],
    ['글 상세', `/stories/${story.id}`, '글 제목'],
    ['글쓰기', '/stories/new', '글쓰기'],
    ['글 수정', `/stories/${story.id}/edit`, '글 수정'],
    ['프로필', '/users/hee', 'hee의 글'],
    ['프로필 수정', '/users/hee/edit', 'hee 정보 수정'],
    ['시리즈 관리', '/users/hee/series', '시리즈 관리'],
    ['404', '/nowhere', '존재하지 않는 페이지입니다.'],
  ])('%s: banner·main·h1이 하나씩 있다', async (_, entry, h1) => {
    renderPage(entry);

    await expectLandmarks(h1);
  });
});
