import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { handleMarkdownEnter } from './enter-markdown';

type KeyOptions = {
  key?: string;
  shiftKey?: boolean;
  isComposing?: boolean;
};

const setup = (value: string, cursor = value.length) => {
  const textarea = document.createElement('textarea');
  textarea.value = value;
  textarea.setSelectionRange(cursor, cursor);

  const onChange = vi.fn();

  const press = ({
    key = 'Enter',
    shiftKey = false,
    isComposing = false,
  }: KeyOptions = {}) => {
    const preventDefault = vi.fn();
    const event = {
      key,
      shiftKey,
      isComposing,
      preventDefault,
      currentTarget: textarea,
    } as unknown as React.KeyboardEvent<HTMLTextAreaElement>;

    handleMarkdownEnter(event, onChange);

    return { preventDefault };
  };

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

    const { preventDefault } = press();

    expect(preventDefault).toHaveBeenCalled();
    expect(onChange).toHaveBeenCalledWith('- apple\n- ');

    textarea.value = '- apple\n- ';
    vi.runAllTimers();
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

    const { preventDefault } = press();

    expect(preventDefault).toHaveBeenCalled();
    expect(onChange).toHaveBeenCalledWith('- apple\n');
  });

  it('목록이 아닌 줄은 기본 동작을 막지 않는다', () => {
    const { onChange, press } = setup('plain text');

    const { preventDefault } = press();

    expect(preventDefault).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
  });

  it.each<[string, KeyOptions]>([
    ['Enter가 아닌 키', { key: 'a' }],
    ['Shift+Enter', { shiftKey: true }],
    ['한글 조합 중', { isComposing: true }],
  ])('%s 는 무시한다', (_, options) => {
    const { onChange, press } = setup('- apple');

    const { preventDefault } = press(options);

    expect(preventDefault).not.toHaveBeenCalled();
    expect(onChange).not.toHaveBeenCalled();
  });
});
