import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRoutesStub } from 'react-router';
import { beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import type { Story } from '~/entities/story';
import { fetcher } from '~/shared/api/fetcher';
import {
  createQueryWrapper,
  WARM_UP_TIMEOUT,
  warmUpFirstRender,
} from '~/shared/config/test-utils';

import EditStoryPage from './edit-story';
import WriteStoryPage from './write-story';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { post: vi.fn(), patch: vi.fn() },
}));

vi.mock('~/shared/lib/toast', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

const USER_ID = '3f6c2a8e-5b1d-4c7a-9e2f-1a2b3c4d5e6f';
const STORY_ID = '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d';
const SERIES = [
  { id: '1d2e3f4a-5b6c-4d7e-8f9a-0b1c2d3e4f5a', title: '회고록' },
  { id: '6a7b8c9d-0e1f-4a2b-9c3d-4e5f6a7b8c9d', title: 'vitest 공부' },
];

const story: Story = {
  id: STORY_ID,
  thumbnailUrl: null,
  title: '기존 제목',
  summary: '',
  content: '기존 본문',
  seriesId: SERIES[0].id,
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
      path: '/stories/new',
      Component: WriteStoryPage,
      loader: () => ({ user: { id: USER_ID }, series: SERIES }),
    },
    {
      path: '/stories/:id/edit',
      Component: EditStoryPage,
      loader: () => ({ story, user: { id: USER_ID }, series: SERIES }),
    },
    { path: '/stories/:id', Component: () => <p>상세 페이지</p> },
  ]);

  render(
    <Wrapper>
      <Stub initialEntries={[entry]} />
    </Wrapper>,
  );

  return userEvent.setup();
};

const seriesSelect = () => screen.findByRole('combobox', { name: '시리즈' });
const saveButton = () => screen.getByRole('button', { name: '저장' });

const chooseSeries = async (
  user: ReturnType<typeof userEvent.setup>,
  name: string,
) => {
  await user.click(await seriesSelect());
  await user.click(await screen.findByRole('option', { name }));
};

beforeAll(
  warmUpFirstRender(
    () => renderPage('/stories/new'),
    () => screen.getByPlaceholderText('제목'),
  ),
  WARM_UP_TIMEOUT,
);

describe('글 작성 페이지 시리즈', () => {
  beforeEach(() => {
    vi.mocked(fetcher.post)
      .mockReset()
      .mockResolvedValue({ storyId: STORY_ID });
  });

  it('고른 시리즈 id를 글과 함께 저장한다', async () => {
    const user = renderPage('/stories/new');

    await chooseSeries(user, 'vitest 공부');
    await user.type(screen.getByPlaceholderText('제목'), '새 글');
    await user.type(screen.getByPlaceholderText('이야기를 들려주세요'), '본문');
    await user.click(saveButton());

    expect(await screen.findByText('상세 페이지')).toBeInTheDocument();
    expect(fetcher.post).toHaveBeenCalledWith('/api/stories', {
      title: '새 글',
      content: '본문',
      thumbnailUrl: null,
      seriesId: SERIES[1].id,
    });
  });
});

describe('글 수정 페이지 시리즈', () => {
  const editPath = `/stories/${STORY_ID}/edit`;

  beforeEach(() => {
    vi.mocked(fetcher.patch)
      .mockReset()
      .mockResolvedValue({ storyId: STORY_ID });
  });

  it('글이 들어 있는 시리즈가 골라져 있다', async () => {
    renderPage(editPath);

    expect(await seriesSelect()).toHaveTextContent('회고록');
  });

  it('시리즈를 안 바꾸고 저장하면 seriesId를 보내지 않는다', async () => {
    const user = renderPage(editPath);

    await seriesSelect();
    await user.click(saveButton());

    await screen.findByText('상세 페이지');
    expect(fetcher.patch).toHaveBeenCalledOnce();
    expect(vi.mocked(fetcher.patch).mock.calls[0][1]).not.toHaveProperty(
      'seriesId',
    );
  });

  it('다른 시리즈로 바꾸면 그 id를 보낸다', async () => {
    const user = renderPage(editPath);

    await chooseSeries(user, 'vitest 공부');
    await user.click(saveButton());

    await screen.findByText('상세 페이지');
    expect(fetcher.patch).toHaveBeenCalledWith(
      `/api/stories/${STORY_ID}`,
      expect.objectContaining({ seriesId: SERIES[1].id }),
    );
  });

  it('"시리즈 없음"을 고르면 null을 보내 시리즈에서 뺀다', async () => {
    const user = renderPage(editPath);

    await chooseSeries(user, '시리즈 없음');
    await user.click(saveButton());

    await screen.findByText('상세 페이지');
    expect(fetcher.patch).toHaveBeenCalledWith(
      `/api/stories/${STORY_ID}`,
      expect.objectContaining({ seriesId: null }),
    );
  });
});
