import { fireEvent, render, screen, within } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { describe, expect, it } from 'vitest';

import type { SeriesSummary } from '../model/entity';
import { SeriesGrid } from './series-grid';

const SERIES: SeriesSummary[] = [
  {
    id: '1d2e3f4a-5b6c-4d7e-8f9a-0b1c2d3e4f5a',
    title: '회고록',
    thumbnailUrl: '/images/a.png',
    storyCount: 3,
  },
  {
    id: '6a7b8c9d-0e1f-4a2b-9c3d-4e5f6a7b8c9d',
    title: 'vitest 공부',
    thumbnailUrl: null,
    storyCount: 0,
  },
];

const renderGrid = (series: SeriesSummary[]) => {
  const Stub = createRoutesStub([
    { path: '/', Component: () => <SeriesGrid series={series} /> },
  ]);

  render(<Stub />);
};

const getCard = (name: string) => screen.getByRole('link', { name });

const getImage = (name: string) =>
  within(getCard(name)).getByRole<HTMLImageElement>('presentation');

describe('SeriesGrid', () => {
  it('시리즈마다 제목을 이름으로 한 카드 링크를 받은 순서대로 보여준다', () => {
    renderGrid(SERIES);

    const links = within(screen.getByRole('list')).getAllByRole('link');
    expect(links).toEqual([getCard('회고록'), getCard('vitest 공부')]);
  });

  it('카드를 누르면 그 시리즈 상세 주소로 간다', () => {
    renderGrid(SERIES);

    expect(getCard('회고록')).toHaveAttribute(
      'href',
      `/series/${SERIES[0].id}`,
    );
    expect(getCard('vitest 공부')).toHaveAttribute(
      'href',
      `/series/${SERIES[1].id}`,
    );
  });

  it('카드에 제목과 글 수를 보여준다', () => {
    renderGrid(SERIES);

    expect(
      within(getCard('회고록')).getByRole('heading', { name: '회고록' }),
    ).toBeInTheDocument();
    expect(within(getCard('회고록')).getByText('글 3개')).toBeInTheDocument();
    expect(
      within(getCard('vitest 공부')).getByText('글 0개'),
    ).toBeInTheDocument();
  });

  it('표지는 장식용 이미지이고, 없으면 기본 이미지를 쓴다', () => {
    renderGrid(SERIES);

    expect(getImage('회고록')).toHaveAttribute('src', '/images/a.png');
    expect(getImage('회고록')).toHaveAttribute('alt', '');
    expect(getImage('vitest 공부')).toHaveAttribute('src', '/no-image.png');
  });

  it('표지 로딩에 실패하면 기본 이미지로 바꾼다', () => {
    renderGrid(SERIES);

    fireEvent.error(getImage('회고록'));

    expect(getImage('회고록')).toHaveAttribute('src', '/no-image.png');
  });

  it('시리즈가 없으면 안내 문구를 보여주고 목록과 링크는 없다', () => {
    renderGrid([]);

    expect(screen.getByText('아직 시리즈가 없습니다.')).toBeInTheDocument();
    expect(screen.queryByRole('list')).not.toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
