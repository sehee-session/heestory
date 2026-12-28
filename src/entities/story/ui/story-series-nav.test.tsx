import { Typography, VStack } from '@sehee-design/react';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

import type { StorySeries } from '../model/entity';
import { StorySeriesNav } from './story-series-nav';

const SERIES: StorySeries = {
  id: '1d2e3f4a-5b6c-4d7e-8f9a-0b1c2d3e4f5a',
  title: '회고록',
  thumbnailUrl: '/images/series.png',
  number: 2,
  total: 3,
  prev: {
    id: '6a7b8c9d-0e1f-4a2b-9c3d-4e5f6a7b8c9d',
    title: '시작하며',
    number: 1,
  },
  next: {
    id: '9f8e7d6c-5b4a-4c3d-8e2f-1a0b9c8d7e6f',
    title: '배포하기',
    number: 3,
  },
};

const renderNav = (series: StorySeries) => {
  const Stub = createRoutesStub([
    { path: '/', Component: () => <StorySeriesNav {...series} /> },
  ]);

  render(<Stub />);
};

const getNav = () => screen.getByRole('navigation', { name: '시리즈' });

const getSeriesLink = () =>
  within(getNav()).getByRole('link', { name: /회고록/ });

describe('StorySeriesNav', () => {
  it('시리즈 카드는 시리즈 상세로 가고 제목과 보러가기 문구를 보여준다', () => {
    renderNav(SERIES);

    const link = getSeriesLink();
    expect(link).toHaveAttribute('href', `/series/${SERIES.id}`);
    expect(within(link).getByText('회고록')).toBeInTheDocument();
    expect(within(link).getByText('시리즈 보러가기')).toBeInTheDocument();
  });

  it('몇 번째 글인지 "2/3편"으로 보여주고 화면 읽기 프로그램에는 "3편 중 2편"으로 읽힌다', () => {
    renderNav(SERIES);

    const link = getSeriesLink();
    expect(within(link).getByText('2/3편')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    expect(link).toHaveAccessibleName(/3편 중 2편/);
    expect(link).not.toHaveAccessibleName(/2\/3편/);
  });

  it('시리즈 표지를 장식용 이미지로 보여준다', () => {
    renderNav(SERIES);

    expect(within(getSeriesLink()).getByRole('presentation')).toHaveAttribute(
      'src',
      '/images/series.png',
    );
  });

  it('표지가 없으면 기본 이미지를 쓴다', () => {
    renderNav({ ...SERIES, thumbnailUrl: null });

    expect(within(getSeriesLink()).getByRole('presentation')).toHaveAttribute(
      'src',
      '/no-image.png',
    );
  });

  it('표지 로딩에 실패하면 기본 이미지로 바꾼다', () => {
    renderNav(SERIES);

    const image =
      within(getSeriesLink()).getByRole<HTMLImageElement>('presentation');
    fireEvent.error(image);

    expect(image).toHaveAttribute('src', '/no-image.png');
  });

  it('이전 글과 다음 글을 편 번호와 제목으로 보여주고 그 글로 간다', () => {
    renderNav(SERIES);

    const prev = within(getNav()).getByRole('link', { name: /이전 글/ });
    expect(prev).toHaveAttribute('href', `/stories/${SERIES.prev?.id}`);
    expect(prev).toHaveAttribute('rel', 'prev');
    expect(within(prev).getByText('1편 · 시작하며')).toBeInTheDocument();

    const next = within(getNav()).getByRole('link', { name: /다음 글/ });
    expect(next).toHaveAttribute('href', `/stories/${SERIES.next?.id}`);
    expect(next).toHaveAttribute('rel', 'next');
    expect(within(next).getByText('3편 · 배포하기')).toBeInTheDocument();
  });

  it('첫 번째 글이면 이전 글 링크가 없다', () => {
    renderNav({ ...SERIES, number: 1, prev: null });

    expect(
      within(getNav()).queryByRole('link', { name: /이전 글/ }),
    ).not.toBeInTheDocument();
    expect(
      within(getNav()).getByRole('link', { name: /다음 글/ }),
    ).toBeInTheDocument();
  });

  it('마지막 글이면 다음 글 링크가 없다', () => {
    renderNav({ ...SERIES, number: 3, next: null });

    expect(
      within(getNav()).getByRole('link', { name: /이전 글/ }),
    ).toBeInTheDocument();
    expect(
      within(getNav()).queryByRole('link', { name: /다음 글/ }),
    ).not.toBeInTheDocument();
  });

  it('앞뒤 글이 모두 없으면 시리즈 카드만 보여준다', () => {
    renderNav({ ...SERIES, number: 1, total: 1, prev: null, next: null });

    expect(within(getNav()).getAllByRole('link')).toEqual([getSeriesLink()]);
  });

  it('화면이 준비되기 전에 실패한 이미지는 다시 불러온다', () => {
    vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(
      true,
    );
    const setAttribute = vi.spyOn(HTMLImageElement.prototype, 'setAttribute');

    renderNav(SERIES);

    const sources = setAttribute.mock.calls.filter(([name]) => name === 'src');
    expect(sources.length).toBeGreaterThan(1);
    expect(new Set(sources.map(([, value]) => value)).size).toBe(1);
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
    const caption = typography({
      as: 'span',
      variant: 'caption',
      color: 'dim',
    });
    const small = typography({ as: 'span', variant: 'small', color: 'dim' });
    renderNav(SERIES);

    expect(screen.getByText(/^시리즈 ·/)).toHaveClass(...caption);
    expect(screen.getByText('이전 글')).toHaveClass(...caption);
    expect(screen.getByText('시리즈 보러가기').parentElement).toHaveClass(
      ...small,
    );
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
    renderNav(SERIES);

    expect(screen.getByText('회고록').parentElement).toHaveClass(...expected);
  });
});
