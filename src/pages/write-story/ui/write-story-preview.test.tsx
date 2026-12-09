import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRoutesStub } from 'react-router';
import { beforeAll, describe, expect, it, vi } from 'vitest';

import {
  createQueryWrapper,
  WARM_UP_TIMEOUT,
  warmUpFirstRender,
} from '~/shared/config/test-utils';

import WriteStoryPage from './write-story';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { post: vi.fn(), patch: vi.fn() },
}));

vi.mock('~/shared/lib/toast', () => ({
  toast: { success: vi.fn(), error: vi.fn() },
}));

const renderPage = () => {
  const { Wrapper } = createQueryWrapper();
  const Stub = createRoutesStub([
    {
      path: '/stories/new',
      Component: WriteStoryPage,
      loader: () => ({ user: null, series: [] }),
    },
  ]);

  render(
    <Wrapper>
      <Stub initialEntries={['/stories/new']} />
    </Wrapper>,
  );

  return userEvent.setup();
};

beforeAll(
  warmUpFirstRender(renderPage, () => screen.getByPlaceholderText('제목')),
  WARM_UP_TIMEOUT,
);

describe('글 작성 페이지 미리보기', () => {
  it('미리보기를 누르면 폼 대신 입력한 내용을 보여주고, 다시 누르면 폼으로 돌아온다', async () => {
    const user = renderPage();

    await user.type(await screen.findByPlaceholderText('제목'), '미리 본 제목');
    await user.click(screen.getByRole('button', { name: '미리보기' }));

    expect(
      await screen.findByRole('heading', { level: 1, name: '미리 본 제목' }),
    ).toBeInTheDocument();
    expect(screen.queryByPlaceholderText('제목')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: '미리보기' }));

    expect(await screen.findByPlaceholderText('제목')).toHaveValue(
      '미리 본 제목',
    );
  });
});
