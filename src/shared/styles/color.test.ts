import { describe, expect, it } from 'vitest';

import { color, darkColor } from './color';

// WCAG 2 상대 밝기·대비 공식
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

const contrast = (a: string, b: string) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};

// 일반 글자는 4.5:1 이상이어야 한다 (WCAG 1.4.3)
const TEXT_MIN = 4.5;

describe.each([
  ['라이트', color],
  ['다크', darkColor],
])('%s 테마 글자 대비', (_, palette) => {
  it.each(['text', 'textDim', 'accent', 'error'] as const)(
    '%s 글자는 bg·surface 위에서 4.5:1 이상이다',
    (token) => {
      expect(contrast(palette[token], palette.bg)).toBeGreaterThanOrEqual(
        TEXT_MIN,
      );
      expect(contrast(palette[token], palette.surface)).toBeGreaterThanOrEqual(
        TEXT_MIN,
      );
    },
  );

  // 기본·경고 버튼은 accent·error 배경 위에 bg색 글자를 쓴다
  it.each(['accent', 'error'] as const)(
    '%s 배경 버튼의 글자는 4.5:1 이상이다',
    (token) => {
      expect(contrast(palette.bg, palette[token])).toBeGreaterThanOrEqual(
        TEXT_MIN,
      );
    },
  );
});
