import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { MarkdownHelper } from './md-helper';

const Editor = ({ initialValue }: { initialValue: string }) => {
  const [value, setValue] = React.useState(initialValue);
  const textareaRef = React.useRef<HTMLTextAreaElement>(null);

  return (
    <>
      <MarkdownHelper textareaRef={textareaRef} onChangeTextarea={setValue} />
      <textarea
        aria-label="content"
        ref={textareaRef}
        value={value}
        onChange={(event) => setValue(event.target.value)}
      />
    </>
  );
};

const setup = (initialValue: string, start: number, end = start) => {
  render(<Editor initialValue={initialValue} />);

  const textarea = screen.getByRole<HTMLTextAreaElement>('textbox', {
    name: 'content',
  });
  textarea.setSelectionRange(start, end);

  return { textarea, user: userEvent.setup() };
};

const flushAnimationFrame = () => {
  act(() => {
    vi.runAllTimers();
  });
};

describe('MarkdownHelper', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame'] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('서식 버튼을 누르면 선택 영역에 서식을 적용하고 선택을 유지한다', async () => {
    const { textarea, user } = setup('hello world', 6, 11);

    await user.click(screen.getByRole('button', { name: 'Bold' }));
    flushAnimationFrame();

    expect(textarea).toHaveValue('hello **world**');
    expect(
      textarea.value.slice(textarea.selectionStart, textarea.selectionEnd),
    ).toBe('world');
  });

  it.each([
    ['Italic', '*text*'],
    ['Strikethrough', '~~text~~'],
    ['Code block', '```\ntext\n```'],
    ['Unordered list', '- '],
    ['Ordered list', '1. '],
    ['Link', '[text](url)'],
    ['Footnote', '[^1]\n\n[^1]: '],
  ])('%s 버튼은 빈 에디터에 %j 를 넣는다', async (label, expected) => {
    const { textarea, user } = setup('', 0);

    await user.click(screen.getByRole('button', { name: label }));

    expect(textarea).toHaveValue(expected);
  });

  it('Table 버튼은 표 템플릿을 넣는다', async () => {
    const { textarea, user } = setup('', 0);

    await user.click(screen.getByRole('button', { name: 'Table' }));

    expect(textarea.value).toContain('| Header 1 | Header 2 |');
  });

  it('Heading select로 현재 줄을 heading으로 바꾼다', async () => {
    const { textarea, user } = setup('title', 2);

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Heading' }),
      'h3',
    );

    expect(textarea).toHaveValue('### title');
  });

  it('Heading select는 선택 후 다시 placeholder로 돌아간다', async () => {
    const { user } = setup('title', 0);
    const select = screen.getByRole('combobox', { name: 'Heading' });

    await user.selectOptions(select, 'h1');

    expect(select).toHaveValue(' ');
  });
});
