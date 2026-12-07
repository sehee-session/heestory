import { render, screen, within } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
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

  it('시리즈가 있으면 본문 뒤에 시리즈 영역을 보여준다', () => {
    const Stub = createRoutesStub([
      {
        path: '/',
        Component: () => (
          <StoryDetail
            {...story}
            series={{
              id: '1d2e3f4a-5b6c-4d7e-8f9a-0b1c2d3e4f5a',
              title: '회고록',
              thumbnailUrl: null,
              number: 1,
              total: 1,
              prev: null,
              next: null,
            }}
          />
        ),
      },
    ]);
    render(<Stub />);

    const nav = screen.getByRole('navigation', { name: '시리즈' });
    expect(within(nav).getByText('회고록')).toBeInTheDocument();
    expect(
      screen.getByText('본문 내용').compareDocumentPosition(nav) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('시리즈가 없으면 시리즈 영역이 없다', () => {
    render(<StoryDetail {...story} series={null} />);

    expect(
      screen.queryByRole('navigation', { name: '시리즈' }),
    ).not.toBeInTheDocument();
  });

  it('썸네일이 null이면 기본 이미지를 쓴다', () => {
    render(<StoryDetail {...story} thumbnailUrl={null} />);

    expect(screen.getByRole('presentation')).toHaveAttribute(
      'src',
      '/no-image.png',
    );
  });
});
