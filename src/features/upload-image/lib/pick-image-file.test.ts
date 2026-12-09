import { describe, expect, it } from 'vitest';

import { pickImageFile } from './pick-image-file';

const file = (name: string, type: string) => new File(['x'], name, { type });

describe('pickImageFile', () => {
  it('이미지 파일 중 첫 번째를 고른다', () => {
    const first = file('a.png', 'image/png');
    const second = file('b.png', 'image/png');

    expect(
      pickImageFile([file('a.txt', 'text/plain'), first, second] as never),
    ).toBe(first);
  });

  it('이미지가 없거나 목록이 비었으면 undefined', () => {
    expect(
      pickImageFile([file('a.txt', 'text/plain')] as never),
    ).toBeUndefined();
    expect(pickImageFile(null)).toBeUndefined();
    expect(pickImageFile(undefined)).toBeUndefined();
  });
});
