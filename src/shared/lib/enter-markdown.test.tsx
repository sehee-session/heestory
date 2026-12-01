import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { handleMarkdownEnter } from './enter-markdown';

type KeyOptions = {
  key?: string;
  shiftKey?: boolean;
  isComposing?: boolean;
  keyCode?: number;
};

// 실제 React 이벤트(SyntheticEvent)를 거치도록 textarea를 렌더링해서 누른다
const setup = (value: string, cursor = value.length) => {
  const onChange = vi.fn();

  render(
    <textarea
      aria-label="content"
      defaultValue={value}
      onKeyDown={(event) => handleMarkdownEnter(event, onChange)}
    />,
  );

  const textarea = screen.getByRole<HTMLTextAreaElement>('textbox');
  textarea.setSelectionRange(cursor, cursor);

  // fireEvent는 preventDefault가 호출되면 false를 돌려준다
  const press = ({ key = 'Enter', ...options }: KeyOptions = {}) => ({
    prevented: !fireEvent.keyDown(textarea, { key, ...options }),
  });

  return { textarea, onChange, press };
};

describe('handleMarkdownEnter', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['requestAnimationFrame'] });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('비순서 목록에서 Enter를 누르면 같은 마커로 다음 항목을 만든다', () => {
    const { textarea, onChange, press } = setup('- apple');

    expect(press().prevented).toBe(true);
    expect(onChange).toHaveBeenCalledWith('- apple\n- ');

    textarea.value = '- apple\n- ';
    act(() => {
      vi.runAllTimers();
    });
    expect(textarea.selectionStart).toBe('- apple\n- '.length);
  });

  it('순서 목록이면 번호를 1 올린다', () => {
    const { onChange, press } = setup('9. nine');

    press();

    expect(onChange).toHaveBeenCalledWith('9. nine\n10. ');
  });

  it('들여쓰기를 유지한다', () => {
    const { onChange, press } = setup('- parent\n  * child');

    press();

    expect(onChange).toHaveBeenCalledWith('- parent\n  * child\n  * ');
  });

  it('커서가 줄 중간에 있으면 커서 뒤 내용을 다음 항목으로 넘긴다', () => {
    const { onChange, press } = setup('- abcd', 4);

    press();

    expect(onChange).toHaveBeenCalledWith('- ab\n- cd');
  });

  it('빈 목록 항목에서 Enter를 누르면 마커를 지우고 목록을 끝낸다', () => {
    const { onChange, press } = setup('- apple\n- ');

    expect(press().prevented).toBe(true);
    expect(onChange).toHaveBeenCalledWith('- apple\n');
  });

  it('목록이 아닌 줄은 기본 동작을 막지 않는다', () => {
    const { onChange, press } = setup('plain text');

    expect(press().prevented).toBe(false);
    expect(onChange).not.toHaveBeenCalled();
  });

  it.each<[string, KeyOptions]>([
    ['Enter가 아닌 키', { key: 'a' }],
    ['Shift+Enter', { shiftKey: true }],
    ['한글 조합 중 (isComposing)', { isComposing: true }],
    // Safari는 조합을 끝내는 Enter에서 isComposing이 false인 대신 keyCode 229를 보낸다
    ['한글 조합 종료 Enter (keyCode 229)', { keyCode: 229 }],
  ])('%s 는 무시한다', (_, options) => {
    const { onChange, press } = setup('- 사과');

    expect(press(options).prevented).toBe(false);
    expect(onChange).not.toHaveBeenCalled();
  });
});
