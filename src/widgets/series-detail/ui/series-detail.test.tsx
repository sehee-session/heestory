import { Typography, VStack } from '@sehee-design/react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRoutesStub } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

import type { SeriesDetail as SeriesDetailData } from '~/entities/series';

import {
  SERIES_STORY_ORDER,
  type SeriesStoryOrder,
} from '../model/series-story-order';
import { SeriesDetail } from './series-detail';

const story = (n: number) => ({
  id: `5b2c1d4e-8f3a-4b6c-9d7e-1a2b3c4d5e${String(n).padStart(2, '0')}`,
  title: `글 ${n}`,
  summary: `요약 ${n}`,
  thumbnailUrl: null,
  seriesOrder: n,
  createdAt: new Date(`2026-12-0${n}T00:00:00.000Z`),
});

const SERIES: SeriesDetailData = {
  id: '1d2e3f4a-5b6c-4d7e-8f9a-0b1c2d3e4f5a',
  userKey: '3f6c2a8e-5b1d-4c7a-9e2f-1a2b3c4d5e6f',
  title: '회고록',
  thumbnailUrl: '/images/series.png',
  author: {
    id: '3f6c2a8e-5b1d-4c7a-9e2f-1a2b3c4d5e6f',
    username: 'hee',
    avatarUrl: null,
  },
  stories: [story(1), story(2), story(3)],
};

type RenderOptions = {
  series?: SeriesDetailData;
  order?: SeriesStoryOrder;
  canManage?: boolean;
};

const renderDetail = ({
  series = SERIES,
  order = SERIES_STORY_ORDER.ASC,
  canManage,
}: RenderOptions = {}) => {
  const onOrderChange = vi.fn();
  const Stub = createRoutesStub([
    {
      path: '/',
      Component: () => (
        <SeriesDetail
          series={series}
          order={order}
          onOrderChange={onOrderChange}
          canManage={canManage}
        />
      ),
    },
  ]);

  render(<Stub />);

  return { onOrderChange, user: userEvent.setup() };
};

const header = () => screen.getByRole('banner');

const storyRows = () =>
  screen.getAllByRole('article').map((article) => ({
    title: within(article).getByRole('heading').textContent,
    number: within(article).getByText(/^\d+편$/).textContent,
  }));

describe('SeriesDetail', () => {
  it('시리즈 제목, 글쓴이, 글 수를 보여준다', () => {
    renderDetail();

    expect(
      screen.getByRole('heading', { level: 1, name: '회고록' }),
    ).toBeInTheDocument();
    expect(within(header()).getByRole('link', { name: 'hee' })).toHaveAttribute(
      'href',
      '/users/hee',
    );
    expect(within(header()).getByText('글 3개')).toBeInTheDocument();
  });

  it('글쓴이 정보가 없으면 글쓴이 링크를 그리지 않는다', () => {
    renderDetail({ series: { ...SERIES, author: null } });

    expect(
      within(header()).queryByRole('link', { name: 'hee' }),
    ).not.toBeInTheDocument();
    expect(within(header()).getByText('글 3개')).toBeInTheDocument();
  });

  it('[1편부터]면 받은 순서대로 글과 편 번호를 보여주고 글 상세로 연결한다', () => {
    renderDetail();

    expect(storyRows()).toEqual([
      { title: '글 1', number: '1편' },
      { title: '글 2', number: '2편' },
      { title: '글 3', number: '3편' },
    ]);
    expect(screen.getByRole('link', { name: '글 1' })).toHaveAttribute(
      'href',
      `/stories/${SERIES.stories[0].id}`,
    );
  });

  it('[최신부터]면 순서를 뒤집어도 편 번호는 그대로다', () => {
    renderDetail({ order: SERIES_STORY_ORDER.DESC });

    expect(storyRows()).toEqual([
      { title: '글 3', number: '3편' },
      { title: '글 2', number: '2편' },
      { title: '글 1', number: '1편' },
    ]);
  });

  it.each([
    [SERIES_STORY_ORDER.ASC, '1편부터', SERIES_STORY_ORDER.DESC],
    [SERIES_STORY_ORDER.DESC, '최신부터', SERIES_STORY_ORDER.ASC],
  ])(
    '정렬이 %s면 버튼에 [%s]를 보여주고 누르면 %s로 바꾸라고 알린다',
    async (order, label, next) => {
      const { onOrderChange, user } = renderDetail({ order });

      const button = screen.getByRole('button', { name: `정렬, ${label}` });
      expect(button).toHaveTextContent(label);

      await user.click(button);

      expect(onOrderChange).toHaveBeenCalledExactlyOnceWith(next);
    },
  );

  it('글이 1개면 정렬 버튼을 그리지 않는다', () => {
    renderDetail({ series: { ...SERIES, stories: [story(1)] } });

    expect(
      screen.queryByRole('button', { name: /^정렬/ }),
    ).not.toBeInTheDocument();
    expect(storyRows()).toEqual([{ title: '글 1', number: '1편' }]);
  });

  it('글이 없으면 안내만 보여주고 정렬 버튼과 글 목록을 그리지 않는다', () => {
    renderDetail({ series: { ...SERIES, stories: [] } });

    expect(
      screen.getByText('아직 이 시리즈에 글이 없습니다.'),
    ).toBeInTheDocument();
    expect(within(header()).getByText('글 0개')).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /^정렬/ }),
    ).not.toBeInTheDocument();
    expect(screen.queryAllByRole('article')).toHaveLength(0);
  });

  it('관리할 수 있으면 [시리즈 관리]를 글쓴이의 시리즈 관리 화면으로 연결한다', () => {
    renderDetail({ canManage: true });

    expect(screen.getByRole('link', { name: '시리즈 관리' })).toHaveAttribute(
      'href',
      '/users/hee/series',
    );
  });

  it.each([
    ['관리할 수 없으면', { canManage: false }],
    [
      '관리할 수 있어도 글쓴이 정보가 없으면',
      { canManage: true, series: { ...SERIES, author: null } },
    ],
  ])('%s [시리즈 관리]를 그리지 않는다', (_, options) => {
    renderDetail(options);

    expect(
      screen.queryByRole('link', { name: '시리즈 관리' }),
    ).not.toBeInTheDocument();
  });

  it('표지가 있으면 표지를 보여준다', () => {
    renderDetail();

    expect(
      within(header()).getByRole<HTMLImageElement>('presentation'),
    ).toHaveAttribute('src', '/images/series.png');
  });

  it('표지가 없으면 대체 이미지를 보여준다', () => {
    renderDetail({ series: { ...SERIES, thumbnailUrl: null } });

    expect(
      within(header()).getByRole<HTMLImageElement>('presentation'),
    ).toHaveAttribute('src', '/no-image.png');
  });

  it('표지를 못 불러오면 대체 이미지로 바꾼다', () => {
    renderDetail();

    const image = within(header()).getByRole<HTMLImageElement>('presentation');
    fireEvent.error(image);

    expect(image).toHaveAttribute('src', '/no-image.png');
  });

  it('구분선은 글 사이에만 넣는다', () => {
    renderDetail();

    const [first, second, third] = screen.getAllByRole('article');
    expect(document.querySelectorAll('hr')).toHaveLength(2);
    expect(first.previousElementSibling).toBeNull();
    expect(first.nextElementSibling?.tagName).toBe('HR');
    expect(second.nextElementSibling?.tagName).toBe('HR');
    expect(third.nextElementSibling).toBeNull();
  });

  it('화면이 준비되기 전에 실패한 이미지는 다시 불러온다', () => {
    vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(
      true,
    );
    const setAttribute = vi.spyOn(HTMLImageElement.prototype, 'setAttribute');

    renderDetail();

    const cover = within(header()).getByRole('presentation');
    const sources = setAttribute.mock.calls.filter(
      ([name], index) =>
        name === 'src' && setAttribute.mock.contexts[index] === cover,
    );
    expect(sources.length).toBeGreaterThan(1);
    vi.restoreAllMocks();
  });
});

describe('작은 글자를 디자인 시스템 Typography로 그린다', () => {
  const typography = (props: React.ComponentProps<typeof Typography>) => {
    const view = render(<Typography {...props}>x</Typography>);
    const classes = [...view.container.firstElementChild!.classList];
    view.unmount();
    return classes;
  };

  it('작은 글자를 디자인 시스템 Typography로 그린다', () => {
    const expected = typography({
      as: 'span',
      variant: 'caption',
      color: 'dim',
    });
    renderDetail();

    expect(screen.getByText('글 3개')).toHaveClass(...expected);
    expect(screen.getByText('1편')).toHaveClass(...expected);
  });
});

describe('Stack 배치', () => {
  const stackClasses = () => {
    const view = render(<VStack gap="xs" />);
    const classes = [...view.container.firstElementChild!.classList];
    view.unmount();
    return classes;
  };

  it('디자인 시스템 Stack으로 배치한다', () => {
    const expected = stackClasses();
    renderDetail();

    expect(
      screen.getByRole('heading', { level: 1 }).closest('header')!
        .parentElement,
    ).toHaveClass(...expected);
  });
});
