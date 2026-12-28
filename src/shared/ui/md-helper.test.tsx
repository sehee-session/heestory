import { act, render, screen, waitFor } from '@testing-library/react';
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

    await user.click(screen.getByRole('button', { name: '굵게' }));
    flushAnimationFrame();

    expect(textarea).toHaveValue('hello **world**');
    expect(
      textarea.value.slice(textarea.selectionStart, textarea.selectionEnd),
    ).toBe('world');
  });

  it('실행 취소가 되도록 insertText로 서식을 넣는다', async () => {
    const { textarea, user } = setup('hello world', 6, 11);
    const execCommand = vi.fn(
      (_command: string, _showUI?: boolean, text = '') => {
        textarea.setRangeText(text);
        return true;
      },
    );
    Object.defineProperty(document, 'execCommand', {
      configurable: true,
      value: execCommand,
    });

    await user.click(screen.getByRole('button', { name: '굵게' }));
    flushAnimationFrame();

    expect(execCommand).toHaveBeenCalledWith('insertText', false, '**world**');
    expect(textarea).toHaveValue('hello **world**');
    expect(
      textarea.value.slice(textarea.selectionStart, textarea.selectionEnd),
    ).toBe('world');
    Reflect.deleteProperty(document, 'execCommand');
  });

  it.each([
    ['기울임', '*text*'],
    ['취소선', '~~text~~'],
    ['코드 블록', '```\ntext\n```'],
    ['글머리 기호 목록', '- '],
    ['번호 목록', '1. '],
    ['링크', '[text](url)'],
    ['각주', '[^1]\n\n[^1]: '],
  ])('%s 버튼은 빈 에디터에 %j 를 넣는다', async (label, expected) => {
    const { textarea, user } = setup('', 0);

    await user.click(screen.getByRole('button', { name: label }));

    expect(textarea).toHaveValue(expected);
  });

  it('Table 버튼은 표 템플릿을 넣는다', async () => {
    const { textarea, user } = setup('', 0);

    await user.click(screen.getByRole('button', { name: '표' }));

    expect(textarea.value).toContain('| Header 1 | Header 2 |');
  });

  const pickHeading = async (
    user: ReturnType<typeof setup>['user'],
    name: string,
  ) => {
    await user.click(screen.getByRole('combobox', { name: 'Heading' }));
    await user.click(screen.getByRole('option', { name }));
  };

  it('Heading select로 현재 줄을 heading으로 바꾼다', async () => {
    const { textarea, user } = setup('title', 2);

    await pickHeading(user, 'Heading 3');

    expect(textarea).toHaveValue('### title');
    await waitFor(() => expect(textarea).toHaveFocus());
  });

  it('Heading select는 선택 후 다시 placeholder로 돌아간다', async () => {
    const { user } = setup('title', 0);

    await pickHeading(user, 'Heading 1');

    expect(screen.getByRole('combobox', { name: 'Heading' })).toHaveTextContent(
      'Heading',
    );
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('서식 버튼 이름은 모두 한국어다', () => {
    setup('', 0);

    const names = screen
      .getAllByRole('button')
      .map((button) => button.getAttribute('aria-label') ?? '');

    expect(screen.getByRole('toolbar', { name: '서식' })).toBeInTheDocument();
    expect(names.filter((name) => /[A-Za-z]/.test(name))).toEqual([]);
  });

  it('제목 크기 선택은 Heading 이름을 유지한다', async () => {
    const { user } = setup('', 0);

    await user.click(screen.getByRole('combobox', { name: 'Heading' }));

    expect(
      screen.getAllByRole('option').map((option) => option.textContent),
    ).toEqual([
      'Heading 1',
      'Heading 2',
      'Heading 3',
      'Heading 4',
      'Heading 5',
      'Heading 6',
      'Paragraph',
    ]);
  });
});
