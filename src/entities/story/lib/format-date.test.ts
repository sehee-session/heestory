import { describe, expect, it } from 'vitest';

import { formatDate } from './format-date';

describe('formatDate', () => {
  it('영문 축약 월 형식으로 포맷한다', () => {
    expect(formatDate(new Date('2026-03-15T12:00:00+09:00'))).toBe(
      'Mar 15, 2026',
    );
  });

  it('실행 환경과 상관없이 Asia/Seoul 기준 날짜를 쓴다', () => {
    // UTC로는 12월 31일이지만 서울 시각으로는 다음 해 1월 1일이다
    expect(formatDate(new Date('2025-12-31T16:00:00Z'))).toBe('Jan 1, 2026');
  });
});
