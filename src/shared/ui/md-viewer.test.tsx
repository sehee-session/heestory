import { Table, Icon, type IconName, toast } from '@sehee-design/react';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { MarkdownViewer } from './md-viewer';

vi.mock('@sehee-design/react', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@sehee-design/react')>()),
  toast: { success: vi.fn(), error: vi.fn() },
}));

const writeText = vi.fn<(text: string) => Promise<void>>();

const glyphOf = (icon: IconName) =>
  render(<Icon icon={icon} />).container.querySelector('svg')!.innerHTML;

describe('MarkdownViewer', () => {
  beforeEach(() => {
    writeText.mockReset();
    userEvent.setup();
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });
  });

  it('heading에 목차와 같은 id를 붙인다', () => {
    render(<MarkdownViewer content={'# Intro\n\n## Intro'} />);

    const headings = screen.getAllByRole('heading');
    expect(headings.map((heading) => heading.id)).toEqual(['intro', 'intro-1']);
  });

  it('본문 이미지는 loading=lazy로 그린다', () => {
    render(<MarkdownViewer content="![photo.png](/images/u1/a.png)" />);

    expect(screen.getByRole('img', { name: 'photo.png' })).toHaveAttribute(
      'loading',
      'lazy',
    );
  });

  it('GFM 문법(표, 취소선)을 렌더링한다', () => {
    render(
      <MarkdownViewer content={'| a | b |\n| - | - |\n| 1 | 2 |\n\n~~old~~'} />,
    );

    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByText('old').tagName).toBe('DEL');
  });

  it('표를 디자인 시스템 Table로 그린다', () => {
    const view = render(
      <Table.Root>
        <Table.Header>
          <Table.Row>
            <Table.Head>a</Table.Head>
          </Table.Row>
        </Table.Header>
      </Table.Root>,
    );
    const expected = (selector: string) => [
      ...view.container.querySelector(selector)!.classList,
    ];
    const classes = ['div', 'table', 'thead', 'tr', 'th'].map(
      (selector) => [selector, expected(selector)] as const,
    );
    view.unmount();

    const { container } = render(
      <MarkdownViewer content={'| a | b |\n| - | - |\n| 1 | 2 |'} />,
    );

    for (const [selector, names] of classes) {
      expect(container.querySelector(`article ${selector}`)).toHaveClass(
        ...names,
      );
    }
  });

  it('http·https 링크는 새 탭으로 연다', () => {
    render(
      <MarkdownViewer
        content={'[a](https://example.com) [b](HTTP://example.com)'}
      />,
    );

    for (const link of screen.getAllByRole('link')) {
      expect(link).toHaveAttribute('target', '_blank');
      expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });

  it('각주·목차·상대 경로 링크는 같은 탭에서 연다', () => {
    render(
      <MarkdownViewer
        content={'[목차](#intro) [글](/stories/1) 본문[^a]\n\n[^a]: 설명'}
      />,
    );

    for (const link of screen.getAllByRole('link')) {
      expect(link).not.toHaveAttribute('target');
      expect(link).not.toHaveAttribute('rel');
    }
  });

  it('각주 영역 제목과 돌아가기 링크 설명을 한국어로 보여 준다', () => {
    render(
      <MarkdownViewer
        content={'본문[^a] 다시[^a] 또[^b]\n\n[^a]: 첫 설명\n[^b]: 둘째 설명'}
      />,
    );

    expect(screen.getByRole('heading', { name: '각주' })).toBeInTheDocument();
    expect(screen.queryByText('Footnotes')).not.toBeInTheDocument();
    expect(
      screen
        .getAllByRole('link', { name: /위치로 돌아가기$/ })
        .map((link) => link.getAttribute('aria-label')),
    ).toEqual([
      '본문의 각주 1 위치로 돌아가기',
      '본문의 각주 1-2 위치로 돌아가기',
      '본문의 각주 2 위치로 돌아가기',
    ]);
  });

  it('각주 항목은 긴 링크도 줄바꿈되도록 overflow-wrap을 준다', () => {
    render(
      <MarkdownViewer
        content={
          '본문[^1]\n\n[^1]: https://example.com/aaaaaaaaaaaaaaaaaaaaaaaa'
        }
      />,
    );

    const item = document.querySelector('section[data-footnotes] li');

    expect(item).toHaveStyle({ overflowWrap: 'anywhere' });
  });

  it('코드 블록 복사 버튼을 누르면 코드를 복사하고 성공 토스트를 띄운다', async () => {
    writeText.mockResolvedValue();
    render(<MarkdownViewer content={'```js\nconst a = 1;\n```'} />);

    const button = screen.getByRole('button');
    expect(button.querySelector('svg')?.innerHTML).toBe(glyphOf('copy'));

    button.click();

    await waitFor(() =>
      expect(toast.success).toHaveBeenCalledWith('성공적으로 복사되었습니다.'),
    );
    expect(writeText).toHaveBeenCalledWith('const a = 1;\n');
    expect(button.querySelector('svg')?.innerHTML).toBe(glyphOf('copySuccess'));
  });

  it('복사에 실패하면 에러 토스트를 띄운다', async () => {
    writeText.mockRejectedValue(new Error('denied'));
    render(<MarkdownViewer content={'```\ncode\n```'} />);

    const button = screen.getByRole('button');
    button.click();

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith('복사에 실패했습니다.'),
    );
    expect(button.querySelector('svg')?.innerHTML).toBe(glyphOf('copy'));
  });
});
