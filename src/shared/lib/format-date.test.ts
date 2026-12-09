import { describe, expect, it } from 'vitest';

import { formatDate } from './format-date';

describe('formatDate', () => {
  it('YYYY. MM. DD. 형식으로 포맷한다', () => {
    expect(formatDate(new Date('2026-03-15T12:00:00+09:00'))).toBe(
      '2026. 03. 15.',
    );
  });

  it('실행 환경과 상관없이 Asia/Seoul 기준 날짜를 쓴다', () => {
    expect(formatDate(new Date('2025-12-31T16:00:00Z'))).toBe('2026. 01. 01.');
  });
});
