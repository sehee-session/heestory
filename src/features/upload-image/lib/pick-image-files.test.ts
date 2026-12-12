import { describe, expect, it } from 'vitest';

import { pickImageFiles } from './pick-image-files';

const file = (name: string, type: string) => new File(['x'], name, { type });

describe('pickImageFiles', () => {
  it('이미지 파일만 순서대로 모두 고른다', () => {
    const first = file('a.png', 'image/png');
    const second = file('b.png', 'image/png');

    expect(
      pickImageFiles([file('a.txt', 'text/plain'), first, second] as never),
    ).toEqual([first, second]);
  });

  it('이미지가 없거나 목록이 비었으면 빈 배열', () => {
    expect(pickImageFiles([file('a.txt', 'text/plain')] as never)).toEqual([]);
    expect(pickImageFiles(null)).toEqual([]);
    expect(pickImageFiles(undefined)).toEqual([]);
  });
});
