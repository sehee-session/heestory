// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { toRouteResult } from '~/server/route-test-utils';

import { loader as notFoundLoader } from './not-found';

describe('not-found 페이지 loader', () => {
  it('404 상태를 돌려준다', async () => {
    expect(await toRouteResult(notFoundLoader())).toMatchObject({
      status: 404,
      body: null,
    });
  });
});
