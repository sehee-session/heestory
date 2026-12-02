import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { StoryThumbnail } from './story-thumbnail';

const getImage = () => screen.getByRole<HTMLImageElement>('presentation');

describe('StoryThumbnail', () => {
  it('thumbnailUrl을 장식용 이미지로 보여준다', () => {
    render(<StoryThumbnail thumbnailUrl="https://cdn.test/a.png" />);

    expect(getImage()).toHaveAttribute('src', 'https://cdn.test/a.png');
    expect(getImage()).toHaveAttribute('alt', '');
  });

  it.each([null, ''])('thumbnailUrl이 %j 이면 기본 이미지를 쓴다', (url) => {
    render(<StoryThumbnail thumbnailUrl={url} />);

    expect(getImage()).toHaveAttribute('src', '/no-image.png');
  });

  it('이미지 로딩에 실패하면 기본 이미지로 바꾼다', () => {
    render(<StoryThumbnail thumbnailUrl="https://cdn.test/broken.png" />);

    fireEvent.error(getImage());

    expect(getImage()).toHaveAttribute('src', '/no-image.png');
  });
});
