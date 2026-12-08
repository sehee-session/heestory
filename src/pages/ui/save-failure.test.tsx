import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRoutesStub, Outlet } from 'react-router';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import type { Story } from '~/entities/story';
import type { User } from '~/entities/user';
import { fetcher } from '~/shared/api/fetcher';
import { createQueryWrapper } from '~/shared/config/test-utils';
import { toast } from '~/shared/lib/toast';

import EditStoryPage from './edit-story';
import EditUserPage from './edit-user';
import WriteStoryPage from './write-story';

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
        {
          path: 'stories/new',
          Component: WriteStoryPage,
          loader: () => ({ user: null, series: [] }),
        },
        {
          path: 'stories/:id/edit',
          Component: EditStoryPage,
          loader: () => ({ story, user: { id: USER_ID }, series: [] }),
        },
        {
          path: 'users/:username/edit',
          Component: EditUserPage,
          loader: () => ({ user }),
        },
        { path: 'stories/:id', Component: () => <p>이동한 페이지</p> },
        { path: 'users/:username', Component: () => <p>이동한 페이지</p> },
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

const expectStayed = async (request: ReturnType<typeof vi.fn>) => {
  await waitFor(() => expect(request).toHaveBeenCalled());
  await waitFor(() => expect(saveButton()).toBeEnabled());
  expect(screen.queryByText('이동한 페이지')).not.toBeInTheDocument();
  expect(toast.success).not.toHaveBeenCalled();
};

const WARM_UP_TIMEOUT = 30_000;

const warmUpFirstRender = async () => {
  renderPage('/stories/new');
  await screen.findByPlaceholderText('제목', undefined, {
    timeout: WARM_UP_TIMEOUT,
  });
  cleanup();
};

describe('저장 실패', () => {
  beforeAll(warmUpFirstRender, WARM_UP_TIMEOUT);

  beforeEach(() => {
    vi.mocked(toast.success).mockReset();
    vi.mocked(fetcher.post)
      .mockReset()
      .mockRejectedValue(new Error('저장 실패'));
    vi.mocked(fetcher.patch)
      .mockReset()
      .mockRejectedValue(new Error('저장 실패'));
  });

  it('글쓰기: 이동하지 않고 다시 저장할 수 있다', async () => {
    const user = renderPage('/stories/new');

    await user.type(await screen.findByPlaceholderText('제목'), '새 글');
    await user.type(screen.getByPlaceholderText('이야기를 들려주세요'), '본문');
    await user.click(saveButton());

    await expectStayed(vi.mocked(fetcher.post));
  });

  it('글 수정: 이동하지 않고 다시 저장할 수 있다', async () => {
    const user = renderPage(`/stories/${STORY_ID}/edit`);

    await screen.findByDisplayValue('기존 제목');
    await user.click(saveButton());

    await expectStayed(vi.mocked(fetcher.patch));
  });

  it('프로필 수정: 이동하지 않고 다시 저장할 수 있다', async () => {
    const user = renderPage('/users/hee/edit');

    await screen.findByDisplayValue('안녕하세요');
    await user.click(saveButton());

    await expectStayed(vi.mocked(fetcher.patch));
  });
});
