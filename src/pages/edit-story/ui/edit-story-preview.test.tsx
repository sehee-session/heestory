import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRoutesStub } from 'react-router';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import type { Story } from '~/entities/story';
import {
  createQueryWrapper,
  WARM_UP_TIMEOUT,
  warmUpFirstRender,
} from '~/shared/config/test-utils';

import EditStoryPage from './edit-story';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { post: vi.fn(), patch: vi.fn() },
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
  createdAt: new Date('2026-03-15T03:00:00Z'),
  updatedAt: new Date('2026-03-15T03:00:00Z'),
};

const renderPage = () => {
  const { Wrapper } = createQueryWrapper();
  const Stub = createRoutesStub([
    {
      path: '/stories/:id/edit',
      Component: EditStoryPage,
      loader: () => ({ story, user: { id: USER_ID }, series: [] }),
    },
  ]);

  render(
    <Wrapper>
      <Stub initialEntries={[`/stories/${STORY_ID}/edit`]} />
    </Wrapper>,
  );

  return userEvent.setup();
};

beforeAll(
  warmUpFirstRender(renderPage, () => screen.getByPlaceholderText('제목')),
  WARM_UP_TIMEOUT,
);

describe('글 수정 페이지 미리보기', () => {
  it('미리보기를 누르면 폼 대신 글의 기존 작성일로 내용을 보여주고, 다시 누르면 폼으로 돌아온다', async () => {
    const user = renderPage();

    await screen.findByDisplayValue('기존 제목');
    await user.click(screen.getByRole('button', { name: '미리보기' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: '기존 제목' }),
    ).toBeInTheDocument();
    expect(screen.getByRole('time')).toHaveAttribute(
      'datetime',
      '2026-03-15T03:00:00.000Z',
    );
    expect(screen.queryByPlaceholderText('제목')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '미리보기' }));

    expect(await screen.findByDisplayValue('기존 제목')).toBeInTheDocument();
  });
});
