import { describe, expect, it } from 'vitest';

import {
  insertAtSelection,
  replacePlaceholder,
  UPLOADING_PLACEHOLDER,
} from './insert-image';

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
        `앞${UPLOADING_PLACEHOLDER}뒤`,
        '/images/u1/a.png',
        'photo.png',
      ),
    ).toBe('앞![photo.png](/images/u1/a.png)뒤');
  });

  it('url이 null이면 자리 표시를 지운다', () => {
    expect(replacePlaceholder(`앞${UPLOADING_PLACEHOLDER}뒤`, null)).toBe(
      '앞뒤',
    );
  });

  it('파일 이름의 대괄호와 줄바꿈은 지워서 문법이 깨지지 않게 한다', () => {
    expect(
      replacePlaceholder(UPLOADING_PLACEHOLDER, '/a.png', 'a[1]\nb.png'),
    ).toBe('![a1b.png](/a.png)');
  });

  it('주소에 $& 같은 치환 패턴이 있어도 그대로 넣는다', () => {
    expect(replacePlaceholder(UPLOADING_PLACEHOLDER, '/a$&b.png')).toBe(
      '![](/a$&b.png)',
    );
  });

  it('자리 표시가 없으면 본문을 그대로 둔다', () => {
    expect(replacePlaceholder('본문', '/a.png')).toBe('본문');
  });
});
