import { Typography } from '@sehee-design/react';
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

    const time = screen.getByText('2026. 01. 01.');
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

  it('링크 이름은 제목만이고, 날짜는 링크 밖 요약 뒤에 둔다', () => {
    render(
      <MemoryRouter>
        <StoryCard {...story} />
      </MemoryRouter>,
    );

    const link = screen.getByRole('link', { name: '첫 글' });
    const summary = screen.getByText('요약입니다');
    const time = screen.getByText('2026. 01. 01.');

    expect(link).not.toContainElement(time);
    expect(
      summary.compareDocumentPosition(time) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('author를 넘기면 날짜 앞에 같은 줄로 보여준다', () => {
    render(
      <MemoryRouter>
        <StoryCard {...story} author={<a href="/users/hee">hee</a>} />
      </MemoryRouter>,
    );

    const author = screen.getByRole('link', { name: 'hee' });
    const time = screen.getByText('2026. 01. 01.');

    expect(author.parentElement).toBe(time.parentElement);
    expect(
      author.compareDocumentPosition(time) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(screen.getByRole('link', { name: '첫 글' })).not.toContainElement(
      author,
    );
  });
});

describe('StoryCard 날짜', () => {
  it('디자인 시스템 Typography로 그린다', () => {
    const view = render(
      <Typography as="time" variant="caption">
        x
      </Typography>,
    );
    const expected = [...view.container.firstElementChild!.classList];
    view.unmount();
    const { container } = render(
      <MemoryRouter>
        <StoryCard {...story} />
      </MemoryRouter>,
    );

    expect(container.querySelector('time')).toHaveClass(...expected);
  });
});
