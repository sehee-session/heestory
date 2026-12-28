import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { MarkdownToc } from './md-toc';

const content = '# Intro\n\n## Setup\n\n### Detail';

const placeHeadings = (tops: Record<string, number>) => {
  Object.entries(tops).forEach(([id, top]) => {
    let element = document.getElementById(id);

    if (!element) {
      element = document.createElement('h2');
      element.id = id;
      document.body.appendChild(element);
    }

    element.getBoundingClientRect = () => ({ top }) as DOMRect;
  });
};

const current = () =>
  screen
    .getAllByRole('link')
    .find((link) => link.getAttribute('aria-current') === 'location');

describe('MarkdownToc', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('heading이 없으면 아무것도 그리지 않는다', () => {
    const { container } = render(<MarkdownToc content="no heading" />);

    expect(container).toBeEmptyDOMElement();
  });

  it('heading 링크를 레벨에 맞는 들여쓰기로 보여준다', () => {
    render(<MarkdownToc content={content} />);

    const nav = screen.getByRole('navigation', { name: '목차' });
    expect(nav).toBeInTheDocument();

    const links = screen.getAllByRole('link');
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '#intro',
      '#setup',
      '#detail',
    ]);
    const [first, second, third] = links.map((link) => link.className);
    expect(new Set([first, second, third]).size).toBe(3);
  });

  it('처음에는 첫 heading이 활성화된다', () => {
    render(<MarkdownToc content={content} />);

    expect(current()).toHaveTextContent('Intro');
  });

  it('스크롤하면 화면 위쪽을 지난 마지막 heading을 활성화한다', () => {
    placeHeadings({ intro: -300, setup: 10, detail: 500 });
    render(<MarkdownToc content={content} />);

    expect(current()).toHaveTextContent('Setup');

    placeHeadings({ intro: -600, setup: -300, detail: 30 });
    act(() => {
      fireEvent.scroll(document);
    });

    expect(current()).toHaveTextContent('Detail');
  });

  it('고정 헤더 아래에 막 도착한 heading을 활성화한다', () => {
    placeHeadings({ intro: -300, setup: 80, detail: 500 });
    render(<MarkdownToc content={content} />);

    expect(current()).toHaveTextContent('Setup');
  });

  it('링크를 누르면 해당 heading을 활성화한다', () => {
    render(<MarkdownToc content={content} />);

    fireEvent.click(screen.getByRole('link', { name: 'Detail' }));

    expect(current()).toHaveTextContent('Detail');
  });
});
