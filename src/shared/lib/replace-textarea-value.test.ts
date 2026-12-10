import { afterEach, describe, expect, it, vi } from 'vitest';

import { replaceTextareaValue } from './replace-textarea-value';

const createTextarea = (value: string) => {
  const textarea = document.createElement('textarea');
  textarea.value = value;
  document.body.appendChild(textarea);

  return textarea;
};

const stubExecCommand = (textarea: HTMLTextAreaElement) => {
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

  return execCommand;
};

describe('replaceTextareaValue', () => {
  afterEach(() => {
    Reflect.deleteProperty(document, 'execCommand');
    document.body.replaceChildren();
  });

  it('달라진 구간만 insertText로 바꾼다', () => {
    const textarea = createTextarea('hello world ok');
    const execCommand = stubExecCommand(textarea);

    expect(replaceTextareaValue(textarea, 'hello **world** ok')).toBe(true);

    expect(execCommand).toHaveBeenCalledWith('insertText', false, '**world**');
    expect(textarea).toHaveValue('hello **world** ok');
    expect(textarea).toHaveFocus();
  });

  it('글자가 지워지기만 하면 delete를 쓴다', () => {
    const textarea = createTextarea('## hello');
    const execCommand = stubExecCommand(textarea);

    expect(replaceTextareaValue(textarea, 'hello')).toBe(true);

    expect(execCommand).toHaveBeenCalledWith('delete');
    expect(textarea).toHaveValue('hello');
  });

  it('바뀐 것이 없으면 아무것도 지우지 않는다', () => {
    const textarea = createTextarea('hello');
    const execCommand = stubExecCommand(textarea);

    expect(replaceTextareaValue(textarea, 'hello')).toBe(true);

    expect(execCommand).not.toHaveBeenCalled();
    expect(textarea).toHaveValue('hello');
  });

  it('execCommand를 쓸 수 없으면 false를 돌려준다', () => {
    const textarea = createTextarea('hello');

    expect(replaceTextareaValue(textarea, '**hello**')).toBe(false);
  });
});
