import { act, fireEvent, render, screen } from '@testing-library/react';
import React from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { handleMarkdownWrap } from './wrap-markdown';

const TestTextarea = ({ initialValue }: { initialValue: string }) => {
  const [value, setValue] = React.useState(initialValue);

  return (
    <textarea
      aria-label="content"
      value={value}
      onChange={(event) => setValue(event.target.value)}
      onKeyDown={(event) => handleMarkdownWrap(event, setValue)}
    />
  );
};

const setup = (value: string, start: number, end = start) => {
  render(<TestTextarea initialValue={value} />);

  const textarea = screen.getByRole<HTMLTextAreaElement>('textbox');
  textarea.setSelectionRange(start, end);

  const press = (key: string, options: KeyboardEventInit = {}) => {
    const prevented = !fireEvent.keyDown(textarea, { key, ...options });
    act(() => {
      vi.advanceTimersToNextFrame();
    });

    return { prevented };
  };

  const selected = () =>
    textarea.value.slice(textarea.selectionStart, textarea.selectionEnd);

  return { textarea, press, selected };
};

describe('handleMarkdownWrap', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame'] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it.each([
    ['(', '(it)'],
    ['[', '[it]'],
    ['{', '{it}'],
    ['`', '`it`'],
    ["'", "'it'"],
    ['"', '"it"'],
    ['*', '*it*'],
    ['_', '_it_'],
    ['~', '~it~'],
  ])('선택한 채로 %s를 누르면 감싼다', (key, expected) => {
    const { textarea, press, selected } = setup('it', 0, 2);

    expect(press(key).prevented).toBe(true);
    expect(textarea).toHaveValue(expected);
    expect(selected()).toBe('it');
  });

  it('선택한 부분만 감싸고 앞뒤 글은 그대로 둔다', () => {
    const { textarea, press, selected } = setup('it toBe ok', 3, 7);

    press('`');

    expect(textarea).toHaveValue('it `toBe` ok');
    expect(selected()).toBe('toBe');
  });

  it('감싼 뒤 이어서 누르면 한 번 더 감싼다', () => {
    const { textarea, press, selected } = setup('bold', 0, 4);

    press('*');
    press('*');

    expect(textarea).toHaveValue('**bold**');
    expect(selected()).toBe('bold');
  });

  it('선택 영역이 없으면 기본 입력에 맡긴다', () => {
    const { textarea, press } = setup('it', 2);

    expect(press('(').prevented).toBe(false);
    expect(textarea).toHaveValue('it');
  });

  it.each(['a', ')', ']', '}', '<', '₩', 'Enter'])(
    '감싸는 문자가 아닌 %s는 건드리지 않는다',
    (key) => {
      const { textarea, press } = setup('it', 0, 2);

      expect(press(key).prevented).toBe(false);
      expect(textarea).toHaveValue('it');
    },
  );

  it.each([{ isComposing: true }, { keyCode: 229 }])(
    '한글 조합 중(%o)에는 감싸지 않는다',
    (options) => {
      const { textarea, press } = setup('it', 0, 2);

      expect(press('(', options).prevented).toBe(false);
      expect(textarea).toHaveValue('it');
    },
  );

  it.each(['metaKey', 'ctrlKey'])(
    '%s와 함께 누른 단축키는 가로채지 않는다',
    (modifier) => {
      const { textarea, press } = setup('it', 0, 2);

      expect(press('[', { [modifier]: true }).prevented).toBe(false);
      expect(textarea).toHaveValue('it');
    },
  );
});
