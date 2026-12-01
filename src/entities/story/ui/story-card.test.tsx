import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router';
import { describe, expect, it } from 'vitest';

import { StoryCard } from './story-card';

const story = {
  id: 's1',
  thumbnailUrl: null,
  title: '첫 글',
  summary: '요약입니다',
  userKey: 'u1',
  userProfiles: null,
  createdAt: new Date('2025-12-31T16:00:00Z'),
  updatedAt: new Date('2025-12-31T16:00:00Z'),
};

describe('StoryCard', () => {
  it('상세 페이지로 가는 링크에 제목, 요약, 날짜를 보여준다', () => {
    render(
      <MemoryRouter>
        <StoryCard {...story} />
      </MemoryRouter>,
    );

    const link = screen.getByRole('link');
    expect(link).toHaveAttribute('href', '/stories/s1');
    expect(
      screen.getByRole('heading', { level: 2, name: '첫 글' }),
    ).toBeInTheDocument();
    expect(screen.getByText('요약입니다')).toBeInTheDocument();

    const time = screen.getByText('Jan 1, 2026');
    expect(time.tagName).toBe('TIME');
    expect(time).toHaveAttribute('dateTime', '2025-12-31T16:00:00.000Z');
  });

  it('썸네일이 없으면 기본 이미지를 쓴다', () => {
    render(
      <MemoryRouter>
        <StoryCard {...story} />
      </MemoryRouter>,
    );

    expect(screen.getByRole('presentation')).toHaveAttribute(
      'src',
      '/no-image.png',
    );
  });
});
