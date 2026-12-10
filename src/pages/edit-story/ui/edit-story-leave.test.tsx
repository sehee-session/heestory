import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRoutesStub, Outlet } from 'react-router';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import type { Story } from '~/entities/story';
import { fetcher } from '~/shared/api/fetcher';
import {
  createQueryWrapper,
  WARM_UP_TIMEOUT,
  warmUpFirstRender,
} from '~/shared/config/test-utils';

import EditStoryPage from './edit-story';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { get: vi.fn(), post: vi.fn(), patch: vi.fn() },
}));

vi.mock('~/shared/lib/toast', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

const USER_ID = '3f6c2a8e-5b1d-4c7a-9e2f-1a2b3c4d5e6f';
const STORY_ID = '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d';

const story: Story = {
  id: STORY_ID,
  thumbnailUrl: null,
  title: '기존 제목',
  summary: '',
  content: '기존 본문',
  seriesId: null,
  series: null,
  userKey: USER_ID,
  userProfiles: null,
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
          path: 'stories/:id/edit',
          Component: EditStoryPage,
          loader: () => ({ story, user: { id: USER_ID }, series: [] }),
        },
        { path: 'stories/:id', Component: () => <p>이동한 페이지</p> },
        { index: true, Component: () => <p>홈 화면</p> },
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

const goHome = (user: ReturnType<typeof userEvent.setup>) =>
  user.click(screen.getByRole('link', { name: '홈' }));

beforeAll(
  warmUpFirstRender(
    () => renderPage(`/stories/${STORY_ID}/edit`),
    () => screen.getByPlaceholderText('제목'),
  ),
  WARM_UP_TIMEOUT,
);

const openEditor = async () => {
  const user = renderPage(`/stories/${STORY_ID}/edit`);
  const title = await screen.findByDisplayValue('기존 제목');

  return { user, title };
};

describe('글 수정 이탈 확인', () => {
  beforeEach(() => {
    vi.mocked(fetcher.patch).mockReset();
  });

  it('고친 내용이 있으면 떠나기 전에 묻는다', async () => {
    const { user, title } = await openEditor();

    await user.type(title, ' 수정');
    await goHome(user);

    expect(await screen.findByRole('alertdialog')).toBeInTheDocument();
  });

  it('원래대로 되돌리면 묻지 않고 이동한다', async () => {
    const { user, title } = await openEditor();

    await user.type(title, 'x{Backspace}');
    await goHome(user);

    expect(await screen.findByText('홈 화면')).toBeInTheDocument();
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });

  it('저장에 성공하면 묻지 않고 이동한다', async () => {
    vi.mocked(fetcher.patch).mockResolvedValue({ storyId: STORY_ID });
    const { user, title } = await openEditor();

    await user.type(title, ' 수정');
    await user.click(saveButton());

    expect(await screen.findByText('이동한 페이지')).toBeInTheDocument();
    expect(screen.queryByRole('alertdialog')).not.toBeInTheDocument();
  });
});
