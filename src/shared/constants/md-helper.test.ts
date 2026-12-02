import { describe, expect, it } from 'vitest';

import { HEADING_SELECT, MARKDOWN_STRATEGIES } from './md-helper';

type Key = keyof typeof MARKDOWN_STRATEGIES;

const run = (
  key: Key,
  value: string,
  selectionStart: number,
  selectionEnd = selectionStart,
) => MARKDOWN_STRATEGIES[key].execute({ value, selectionStart, selectionEnd });

const selected = ({
  text,
  selectionStart,
  selectionEnd,
}: ReturnType<typeof run>) => text.slice(selectionStart, selectionEnd);

describe('MARKDOWN_STRATEGIES', () => {
  describe('wrap (bold / italic / strikethrough / codeBlock)', () => {
    it('선택 영역을 서식으로 감싸고 원래 텍스트를 선택 상태로 둔다', () => {
      const result = run('bold', 'hello world', 6, 11);

      expect(result.text).toBe('hello **world**');
      expect(selected(result)).toBe('world');
    });

    it('선택 영역이 없으면 placeholder(text)를 넣고 선택한다', () => {
      const result = run('italic', 'hi ', 3);

      expect(result.text).toBe('hi *text*');
      expect(selected(result)).toBe('text');
    });

    it('이미 같은 서식으로 감싸져 있으면 서식을 제거한다', () => {
      const result = run('strikethrough', 'a ~~b~~ c', 4, 5);

      expect(result.text).toBe('a b c');
      expect(selected(result)).toBe('b');
    });

    it('codeBlock은 줄바꿈 포함 펜스로 감싼다', () => {
      const result = run('codeBlock', 'x', 0, 1);

      expect(result.text).toBe('```\nx\n```');
      expect(selected(result)).toBe('x');
    });
  });

  describe('line (heading / list / paragraph)', () => {
    it('커서가 있는 줄 전체에 prefix를 붙인다', () => {
      const result = run('h2', 'first\ntitle\nlast', 8);

      expect(result.text).toBe('first\n## title\nlast');
      expect(selected(result)).toBe('## title');
    });

    it('같은 prefix를 다시 적용하면 제거한다', () => {
      expect(run('h2', '## title', 0).text).toBe('title');
      expect(run('unorderedList', '- item', 0).text).toBe('item');
    });

    it('다른 heading / list prefix는 교체한다', () => {
      expect(run('h1', '### title', 0).text).toBe('# title');
      expect(run('unorderedList', '1. item', 0).text).toBe('- item');
      expect(run('orderedList', '## item', 0).text).toBe('1. item');
    });

    it('paragraph는 기존 prefix를 지운다', () => {
      expect(run('paragraph', '## title', 0).text).toBe('title');
      expect(run('paragraph', 'plain', 0).text).toBe('plain');
    });

    it('여러 줄을 선택하면 모든 줄에 적용한다', () => {
      const result = run('unorderedList', 'a\nb\nc', 0, 5);

      expect(result.text).toBe('- a\n- b\n- c');
      expect(selected(result)).toBe('- a\n- b\n- c');
    });

    it('선택이 줄바꿈으로 끝나면 다음 줄은 포함하지 않는다', () => {
      expect(run('unorderedList', 'a\nb', 0, 2).text).toBe('- a\nb');
    });
  });

  describe('link', () => {
    it('선택한 텍스트로 링크를 만들고 url 부분을 선택한다', () => {
      const result = run('link', 'go here', 0, 2);

      expect(result.text).toBe('[go](url) here');
      expect(selected(result)).toBe('url');
    });

    it('선택 영역이 없으면 placeholder 텍스트를 쓴다', () => {
      const result = run('link', '', 0);

      expect(result.text).toBe('[text](url)');
      expect(selected(result)).toBe('url');
    });
  });

  describe('template (table / footnote)', () => {
    it('커서 위치에 템플릿을 넣고 커서를 템플릿 뒤로 옮긴다', () => {
      const result = run('footnote', 'ab', 1);

      expect(result.text).toBe('a[^1]\n\n[^1]: b');
      expect(result.selectionStart).toBe(result.selectionEnd);
      expect(result.text.slice(0, result.selectionStart)).toBe(
        'a[^1]\n\n[^1]: ',
      );
    });

    it('선택 영역은 템플릿으로 바뀐다', () => {
      expect(run('table', 'xREPLACEy', 1, 8).text).toBe(
        'x| Header 1 | Header 2 |\n| --- | --- |\n| Cell 1 | Cell 2 |y',
      );
    });
  });

  it('각 전략의 value는 자신의 key와 같다', () => {
    Object.entries(MARKDOWN_STRATEGIES).forEach(([key, strategy]) => {
      expect(strategy.value).toBe(key);
    });
  });
});

describe('HEADING_SELECT', () => {
  it('h1~h6, paragraph 순서로 구성된다', () => {
    expect(HEADING_SELECT.map(({ value }) => value)).toEqual([
      'h1',
      'h2',
      'h3',
      'h4',
      'h5',
      'h6',
      'paragraph',
    ]);
  });
});
