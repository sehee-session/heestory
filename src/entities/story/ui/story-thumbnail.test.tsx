import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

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

  it('화면이 준비되기 전에 실패한 이미지는 다시 불러온다', () => {
    vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(
      true,
    );
    const setAttribute = vi.spyOn(HTMLImageElement.prototype, 'setAttribute');

    render(<StoryThumbnail thumbnailUrl="https://cdn.test/broken.png" />);

    const sources = setAttribute.mock.calls.filter(([name]) => name === 'src');
    expect(sources.length).toBeGreaterThan(1);
    expect(new Set(sources.map(([, value]) => value)).size).toBe(1);
    vi.restoreAllMocks();
  });
});
