import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { StoryDetail } from './story-detail';

const story = {
  thumbnailUrl: 'https://cdn.test/a.png',
  title: '글 제목',
  summary: '',
  content: '## 본문 소제목\n\n본문 내용',
  createdAt: new Date('2026-03-15T03:00:00Z'),
};

describe('StoryDetail', () => {
  it('제목, 날짜, 썸네일과 마크다운 본문을 보여준다', () => {
    render(<StoryDetail {...story} />);

    expect(
      screen.getByRole('heading', { level: 1, name: '글 제목' }),
    ).toBeInTheDocument();
    expect(screen.getByText('2026. 03. 15.')).toHaveAttribute(
      'dateTime',
      '2026-03-15T03:00:00.000Z',
    );
    expect(screen.getByRole('presentation')).toHaveAttribute(
      'src',
      'https://cdn.test/a.png',
    );
    expect(
      screen.getByRole('heading', { level: 2, name: '본문 소제목' }),
    ).toHaveAttribute('id', '본문-소제목');
    expect(screen.getByText('본문 내용')).toBeInTheDocument();
  });

  it('actions가 있으면 함께 보여준다', () => {
    render(
      <StoryDetail {...story} actions={<button type="button">수정</button>} />,
    );

    expect(screen.getByRole('button', { name: '수정' })).toBeInTheDocument();
  });

  it('썸네일이 null이면 기본 이미지를 쓴다', () => {
    render(<StoryDetail {...story} thumbnailUrl={null} />);

    expect(screen.getByRole('presentation')).toHaveAttribute(
      'src',
      '/no-image.png',
    );
  });
});
