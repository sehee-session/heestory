import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { SeriesCard } from './series-card';
import * as styles from './series-card.css';

const getImage = () => screen.getByRole<HTMLImageElement>('presentation');

describe('SeriesCard', () => {
  it('제목과 글 수를 보여주고, 제목으로 카드 영역 이름을 붙인다', () => {
    render(<SeriesCard title="회고록" thumbnailUrl={null} storyCount={3} />);

    expect(screen.getByRole('heading', { name: '회고록' })).toBeInTheDocument();
    expect(screen.getByText('글 3개')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: '회고록' })).toBeInTheDocument();
  });

  it('표지를 장식용 이미지로 보여준다', () => {
    render(
      <SeriesCard title="회고록" thumbnailUrl="/images/a.png" storyCount={0} />,
    );

    expect(getImage()).toHaveAttribute('src', '/images/a.png');
    expect(getImage()).toHaveAttribute('alt', '');
  });

  it('표지가 없으면 기본 이미지를 쓴다', () => {
    render(<SeriesCard title="회고록" thumbnailUrl={null} storyCount={0} />);

    expect(getImage()).toHaveAttribute('src', '/no-image.png');
  });

  it('표지 로딩에 실패하면 기본 이미지로 바꾼다', () => {
    render(
      <SeriesCard
        title="회고록"
        thumbnailUrl="/images/broken.png"
        storyCount={0}
      />,
    );

    fireEvent.error(getImage());

    expect(getImage()).toHaveAttribute('src', '/no-image.png');
  });

  it('children(버튼 등)을 카드 안에 보여준다', () => {
    render(
      <SeriesCard title="회고록" thumbnailUrl={null} storyCount={0}>
        <button type="button">수정</button>
      </SeriesCard>,
    );

    expect(screen.getByRole('button', { name: '수정' })).toBeInTheDocument();
  });

  it('children 영역은 버튼 줄의 작은 글자 스타일을 덮어쓴다', () => {
    render(
      <SeriesCard title="회고록" thumbnailUrl={null} storyCount={0}>
        <span>순서 목록</span>
      </SeriesCard>,
    );

    expect(screen.getByText('순서 목록').parentElement).toHaveClass(
      styles.actions,
    );
  });
});
