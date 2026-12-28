import { fireEvent, render, screen } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { describe, expect, it, vi } from 'vitest';

import { Header } from './header';
import * as styles from './header.css';

const renderHeader = (props: React.ComponentProps<typeof Header>) => {
  const Stub = createRoutesStub([
    { path: '/stories', Component: () => <Header {...props} /> },
  ]);

  render(<Stub initialEntries={['/stories']} />);
};

describe('Header', () => {
  it('홈 링크와 현재 위치 텍스트를 보여준다', async () => {
    renderHeader({ text: 'stories' });

    const home = await screen.findByRole('link', { name: '홈' });
    expect(home).toHaveAttribute('href', '/');
    expect(home).toHaveTextContent('~/');
    expect(home.parentElement).toHaveTextContent('~/stories');
  });

  it('홈 링크에 누르는 영역을 넓히는 스타일을 붙인다', async () => {
    renderHeader({ text: 'stories' });

    expect(await screen.findByRole('link', { name: '홈' })).toHaveClass(
      styles.home,
    );
  });

  it('색상 모드 토글을 항상 보여준다', async () => {
    renderHeader({ text: 'stories' });

    expect(
      await screen.findByRole('combobox', { name: '색상 모드' }),
    ).toBeInTheDocument();
  });

  it('actions를 토글 뒤에 함께 보여준다', async () => {
    renderHeader({
      text: 'stories',
      actions: [
        <button key="write" type="button">
          글쓰기
        </button>,
        <button key="save" type="button">
          저장
        </button>,
      ],
    });

    await screen.findByRole('button', { name: '글쓰기' });

    expect(
      screen.getAllByRole('button').map((button) => button.textContent),
    ).toEqual(['글쓰기', '저장']);
    expect(
      screen
        .getByRole('combobox', { name: '색상 모드' })
        .compareDocumentPosition(
          screen.getByRole('button', { name: '글쓰기' }),
        ),
    ).toBe(Node.DOCUMENT_POSITION_FOLLOWING);
  });

  it('아래로 스크롤하면 헤더를 숨기고 위로 스크롤하면 다시 보여준다', async () => {
    renderHeader({ text: 'stories' });
    const header = await screen.findByRole('banner');
    Object.defineProperty(header, 'offsetHeight', { value: 64 });
    Object.defineProperty(document.documentElement, 'scrollHeight', {
      value: 2000,
      configurable: true,
    });

    const scrollTo = (y: number) => {
      vi.stubGlobal('scrollY', y);
      fireEvent.scroll(window);
    };

    scrollTo(300);
    expect(header.style.translate).toBe('0px -64px');

    scrollTo(200);
    expect(header.style.translate).toBe('');

    vi.unstubAllGlobals();
    Reflect.deleteProperty(document.documentElement, 'scrollHeight');
  });
});
