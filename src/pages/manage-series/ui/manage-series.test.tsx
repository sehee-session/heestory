import { Typography } from '@sehee-design/react';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRoutesStub } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { Series } from '~/entities/series';
import { fetcher } from '~/shared/api/fetcher';
import { createQueryWrapper } from '~/shared/config/test-utils';

import ManageSeriesPage from './manage-series';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: { post: vi.fn(), patch: vi.fn(), delete: vi.fn() },
}));

const date = new Date('2026-01-01T00:00:00.000Z');

const story = (id: string, order: number) => ({
  id,
  title: `글 ${id}`,
  summary: '',
  thumbnailUrl: null,
  seriesOrder: order,
  createdAt: date,
});

const series = (
  id: string,
  title: string,
  stories: Series['stories'] = [],
): Series => ({
  id,
  userKey: 'u1',
  title,
  thumbnailUrl: null,
  stories,
  createdAt: date,
  updatedAt: date,
});

const renderPage = (seriesList: Series[]) => {
  const loader = vi.fn(() => ({ seriesList }));
  const { Wrapper } = createQueryWrapper();
  const Stub = createRoutesStub([
    {
      path: '/users/:username/series',
      loader,
      Component: ManageSeriesPage,
    },
  ]);

  render(
    <Wrapper>
      <Stub initialEntries={['/users/hee/series']} />
    </Wrapper>,
  );

  return { loader, user: userEvent.setup() };
};

const card = (title: string) => screen.getByRole('region', { name: title });

describe('시리즈 관리 화면', () => {
  beforeEach(() => {
    vi.mocked(fetcher.post).mockReset();
    vi.mocked(fetcher.patch).mockReset();
  });

  it('시리즈가 없으면 안내를 보여준다', async () => {
    renderPage([]);

    expect(
      await screen.findByText('아직 시리즈가 없어요.'),
    ).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
  });

  it('시리즈마다 카드와 글 수를 보여준다', async () => {
    renderPage([
      series('se1', '회고록', [story('s1', 1), story('s2', 2)]),
      series('se2', '공부'),
    ]);

    expect(
      within(await screen.findByRole('region', { name: '회고록' })).getByText(
        '글 2개',
      ),
    ).toBeInTheDocument();
    expect(within(card('공부')).getByText('글 0개')).toBeInTheDocument();
  });

  it('글이 2개 이상인 시리즈에만 [순서 편집]을 보여준다', async () => {
    renderPage([
      series('se1', '회고록', [story('s1', 1), story('s2', 2)]),
      series('se2', '한 편', [story('s3', 1)]),
    ]);

    await screen.findByRole('region', { name: '회고록' });

    expect(
      within(card('회고록')).getByRole('button', { name: '순서 편집' }),
    ).toBeInTheDocument();
    expect(
      within(card('한 편')).queryByRole('button', { name: '순서 편집' }),
    ).not.toBeInTheDocument();
  });

  it('[수정]을 누르면 기존 제목이 채워진 수정 폼이 열리고, 저장하면 PATCH한다', async () => {
    vi.mocked(fetcher.patch).mockResolvedValue({ seriesId: 'se1' });
    const { user } = renderPage([series('se1', '회고록')]);

    await user.click(
      within(await screen.findByRole('region', { name: '회고록' })).getByRole(
        'button',
        { name: '수정' },
      ),
    );
    const title = within(card('회고록')).getByRole('textbox', {
      name: '시리즈 제목',
    });
    expect(title).toHaveValue('회고록');

    await user.clear(title);
    await user.type(title, '  새 이름  ');
    await user.click(
      within(card('회고록')).getByRole('button', { name: '저장' }),
    );

    await waitFor(() =>
      expect(fetcher.patch).toHaveBeenCalledWith('/api/series/se1', {
        title: '새 이름',
        thumbnailUrl: null,
      }),
    );
  });

  it('한 번에 카드 하나만 열린다', async () => {
    const { user } = renderPage([
      series('se1', '회고록', [story('s1', 1), story('s2', 2)]),
      series('se2', '공부'),
    ]);

    await user.click(
      within(await screen.findByRole('region', { name: '회고록' })).getByRole(
        'button',
        { name: '순서 편집' },
      ),
    );
    expect(screen.getByRole('list', { name: '글 순서' })).toBeInTheDocument();

    await user.click(
      within(card('공부')).getByRole('button', { name: '수정' }),
    );

    expect(
      screen.queryByRole('list', { name: '글 순서' }),
    ).not.toBeInTheDocument();
    expect(
      within(card('공부')).getByRole('textbox', { name: '시리즈 제목' }),
    ).toBeInTheDocument();
  });

  it('새 시리즈는 제목 앞뒤 공백을 빼고 POST한 뒤 폼을 비우고 목록을 다시 불러온다', async () => {
    vi.mocked(fetcher.post).mockResolvedValue({ seriesId: 'se9' });
    const { loader, user } = renderPage([]);

    const newSeries = await screen.findByRole('region', { name: '새 시리즈' });
    const title = within(newSeries).getByRole('textbox', {
      name: '시리즈 제목',
    });
    await user.type(title, '  회고록  ');
    const loadsBefore = loader.mock.calls.length;
    await user.click(within(newSeries).getByRole('button', { name: '추가' }));

    await waitFor(() =>
      expect(fetcher.post).toHaveBeenCalledWith('/api/series', {
        title: '회고록',
        thumbnailUrl: null,
      }),
    );
    await waitFor(() => expect(title).toHaveValue(''));
    expect(loader.mock.calls.length).toBeGreaterThan(loadsBefore);
  });

  it('구분선은 두 번째 시리즈부터 위에 넣는다', async () => {
    renderPage([series('se1', '회고록'), series('se2', '공부')]);

    await screen.findByRole('region', { name: '회고록' });

    expect(document.querySelectorAll('hr')).toHaveLength(1);
    expect(card('공부').previousElementSibling?.tagName).toBe('HR');
  });

  it('화면 아래에 footer를 보여준다', async () => {
    renderPage([]);

    expect(await screen.findByRole('contentinfo')).toBeInTheDocument();
  });
});

describe('작은 글자를 디자인 시스템 Typography로 그린다', () => {
  const typography = (props: React.ComponentProps<typeof Typography>) => {
    const view = render(<Typography {...props}>x</Typography>);
    const classes = [...view.container.firstElementChild!.classList];
    view.unmount();
    return classes;
  };

  it('작은 글자를 디자인 시스템 Typography로 그린다', async () => {
    const expected = typography({ color: 'dim' });
    renderPage([]);

    expect(await screen.findByText('아직 시리즈가 없어요.')).toHaveClass(
      ...expected,
    );
  });
});
