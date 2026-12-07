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
