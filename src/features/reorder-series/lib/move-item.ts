// index의 항목을 한 칸 위(-1)나 아래(1)로 옮긴 새 배열을 돌려준다. 끝을 넘으면 그대로 둔다
export const moveItem = <T>(items: T[], index: number, direction: -1 | 1) => {
  const target = index + direction;

  if (
    index < 0 ||
    index >= items.length ||
    target < 0 ||
    target >= items.length
  ) {
    return items;
  }

  const next = [...items];
  [next[index], next[target]] = [next[target], next[index]];

  return next;
};
