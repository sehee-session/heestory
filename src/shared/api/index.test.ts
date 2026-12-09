import { describe, expect, it } from 'vitest';

import * as sharedApi from './index';

describe('shared/api 배럴', () => {
  it('브라우저에서 쓰는 fetcher만 내보낸다', () => {
    expect(Object.keys(sharedApi)).toEqual(['fetcher']);
  });
});
