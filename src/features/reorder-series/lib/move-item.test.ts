import { describe, expect, it } from 'vitest';

import { moveItem } from './move-item';

describe('moveItem', () => {
  const items = ['a', 'b', 'c'];

  it('위(-1)로 옮기면 바로 위 항목과 자리를 바꾼다', () => {
    expect(moveItem(items, 2, -1)).toEqual(['a', 'c', 'b']);
  });

  it('아래(1)로 옮기면 바로 아래 항목과 자리를 바꾼다', () => {
    expect(moveItem(items, 0, 1)).toEqual(['b', 'a', 'c']);
  });

  it.each([
    ['맨 위를 위로', 0, -1],
    ['맨 아래를 아래로', 2, 1],
    ['없는 위치', 5, -1],
    ['음수 위치', -1, 1],
  ] as const)('%s 옮기면 그대로 둔다', (_, index, direction) => {
    expect(moveItem(items, index, direction)).toBe(items);
  });

  // React 상태로 쓰므로 원래 배열을 바꾸면 화면이 다시 그려지지 않는다
  it('원래 배열은 바꾸지 않고 새 배열을 돌려준다', () => {
    const original = ['a', 'b', 'c'];

    const moved = moveItem(original, 0, 1);

    expect(original).toEqual(['a', 'b', 'c']);
    expect(moved).not.toBe(original);
  });
});
