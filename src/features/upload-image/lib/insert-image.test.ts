import { describe, expect, it } from 'vitest';

import {
  createPlaceholder,
  insertAtSelection,
  replacePlaceholder,
  replacePlaceholderKeepingCaret,
} from './insert-image';

const PLACEHOLDER = '![업로드 중… abc12345]()';

describe('createPlaceholder', () => {
  it('업로드마다 다른 자리 표시를 만든다', () => {
    expect(createPlaceholder()).toMatch(/^!\[업로드 중… [0-9a-f]{8}\]\(\)$/);
    expect(createPlaceholder()).not.toBe(createPlaceholder());
  });
});

describe('insertAtSelection', () => {
  it('커서 위치에 끼워 넣고 커서를 넣은 글자 뒤로 옮긴다', () => {
    expect(insertAtSelection('ab', 1, 1, 'X')).toEqual({
      value: 'aXb',
      cursor: 2,
    });
  });

  it('선택한 영역은 넣는 글자로 바꾼다', () => {
    expect(insertAtSelection('abcd', 1, 3, 'X')).toEqual({
      value: 'aXd',
      cursor: 2,
    });
  });
});

describe('replacePlaceholder', () => {
  it('자리 표시를 파일 이름을 alt로 쓴 이미지 문법으로 바꾼다', () => {
    expect(
      replacePlaceholder(
        `앞${PLACEHOLDER}뒤`,
        PLACEHOLDER,
        '/images/u1/a.png',
        'photo.png',
      ),
    ).toBe('앞![photo.png](/images/u1/a.png)뒤');
  });

  it('url이 null이면 자리 표시를 지운다', () => {
    expect(replacePlaceholder(`앞${PLACEHOLDER}뒤`, PLACEHOLDER, null)).toBe(
      '앞뒤',
    );
  });

  it('파일 이름의 대괄호와 줄바꿈은 지워서 문법이 깨지지 않게 한다', () => {
    expect(
      replacePlaceholder(PLACEHOLDER, PLACEHOLDER, '/a.png', 'a[1]\nb.png'),
    ).toBe('![a1b.png](/a.png)');
  });

  it('주소에 $& 같은 치환 패턴이 있어도 그대로 넣는다', () => {
    expect(replacePlaceholder(PLACEHOLDER, PLACEHOLDER, '/a$&b.png')).toBe(
      '![](/a$&b.png)',
    );
  });

  it('자리 표시가 없으면 본문을 그대로 둔다', () => {
    expect(replacePlaceholder('본문', PLACEHOLDER, '/a.png')).toBe('본문');
  });

  it('토큰이 다른 비슷한 글자는 건드리지 않고 정확히 같은 자리 표시만 바꾼다', () => {
    const lookalike = '![업로드 중… ffffffff]()';

    expect(
      replacePlaceholder(
        `${lookalike}${PLACEHOLDER}`,
        PLACEHOLDER,
        '/a.png',
        'a.png',
      ),
    ).toBe(`${lookalike}![a.png](/a.png)`);
  });
});

describe('replacePlaceholderKeepingCaret', () => {
  const IMAGE = '![a.png](/a.png)';
  const grown = IMAGE.length - PLACEHOLDER.length;

  it('자리 표시 바로 뒤에 있던 커서는 이미지 바로 뒤로 옮긴다', () => {
    const value = `앞${PLACEHOLDER}뒤`;
    const caret = 1 + PLACEHOLDER.length;

    expect(
      replacePlaceholderKeepingCaret(
        value,
        PLACEHOLDER,
        caret,
        '/a.png',
        'a.png',
      ),
    ).toEqual({ value: `앞${IMAGE}뒤`, caret: 1 + IMAGE.length });
  });

  it('자리 표시 뒤로 옮겨 간 커서는 늘어난 길이만큼 같이 민다', () => {
    const value = `앞${PLACEHOLDER}뒤`;
    const caret = value.length;

    expect(
      replacePlaceholderKeepingCaret(
        value,
        PLACEHOLDER,
        caret,
        '/a.png',
        'a.png',
      ).caret,
    ).toBe(caret + grown);
  });

  it('자리 표시 앞에 있던 커서는 그대로 둔다', () => {
    const value = `앞${PLACEHOLDER}뒤`;

    expect(
      replacePlaceholderKeepingCaret(value, PLACEHOLDER, 0, '/a.png', 'a.png')
        .caret,
    ).toBe(0);
  });

  it('자리 표시 안에 있던 커서는 이미지 뒤로 옮긴다', () => {
    const value = `앞${PLACEHOLDER}뒤`;

    expect(
      replacePlaceholderKeepingCaret(value, PLACEHOLDER, 3, '/a.png', 'a.png')
        .caret,
    ).toBe(1 + IMAGE.length);
  });

  it('실패해서 지울 때는 커서를 지운 길이만큼 당긴다', () => {
    const value = `앞${PLACEHOLDER}뒤`;

    expect(
      replacePlaceholderKeepingCaret(value, PLACEHOLDER, value.length, null),
    ).toEqual({
      value: '앞뒤',
      caret: 2,
    });
  });

  it('자리 표시가 없으면 그대로 돌려준다', () => {
    expect(
      replacePlaceholderKeepingCaret('본문', PLACEHOLDER, 1, '/a.png'),
    ).toEqual({
      value: '본문',
      caret: 1,
    });
  });
});
