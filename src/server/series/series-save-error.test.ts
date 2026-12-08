// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { SERIES_ERROR } from '~/entities/series';
import { graphqlClientError } from '~/server/route-test-utils';
import { getSeriesSaveError } from './series-save-error.server';

describe('getSeriesSaveError', () => {
  it('시리즈가 가득 찼으면 FULL을 돌려준다', () => {
    expect(getSeriesSaveError(graphqlClientError('series is full'))).toBe(
      SERIES_ERROR.FULL,
    );
  });

  it.each([
    ['트리거가 주인이 아니라고 하면', 'series not owned by story author'],
    [
      '외래 키 위반이면',
      'insert or update on table "stories" violates foreign key constraint "stories_series_fkey"',
    ],
  ])('%s NOT_FOUND를 돌려준다', (_, message) => {
    expect(getSeriesSaveError(graphqlClientError(message))).toBe(
      SERIES_ERROR.NOT_FOUND,
    );
  });

  it('여러 에러 중 하나만 맞아도 찾는다', () => {
    expect(
      getSeriesSaveError(
        graphqlClientError('something else', 'series is full'),
      ),
    ).toBe(SERIES_ERROR.FULL);
  });

  it.each([
    ['모르는 문구', graphqlClientError('permission denied')],
    ['errors가 비었을 때', graphqlClientError()],
    ['GraphQL 에러가 아닐 때', new Error('series is full')],
    ['에러가 아닌 값', 'series is full'],
  ])('%s면 null을 돌려준다', (_, error) => {
    expect(getSeriesSaveError(error)).toBeNull();
  });
});
