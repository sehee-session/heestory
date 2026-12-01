import { describe, expect, it } from 'vitest';

import { getSafeReturnTo } from './safe-return-to';

describe('getSafeReturnTo', () => {
  it.each(['/', '/stories/new', '/stories/1?tab=a#top', '/users/%ED%9D%AC'])(
    '같은 사이트 경로 %s 는 그대로 돌려준다',
    (value) => {
      expect(getSafeReturnTo(value)).toBe(value);
    },
  );

  it.each<[string | null | undefined, string]>([
    [null, '값 없음'],
    [undefined, '값 없음'],
    ['', '빈 문자열'],
    ['stories', '/로 시작하지 않음'],
    ['https://evil.test', '절대 URL'],
    ['//evil.test', '프로토콜 상대 URL'],
    ['/\\evil.test', '역슬래시 (브라우저가 //로 해석)'],
    ['/stories\nnew', '줄바꿈'],
    ['/stories\tnew', '탭'],
    ['/stories\u007fnew', 'DEL 문자'],
  ])('%j (%s) 는 null', (value) => {
    expect(getSafeReturnTo(value)).toBeNull();
  });
});
