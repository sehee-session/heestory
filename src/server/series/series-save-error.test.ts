// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { SERIES_ERROR } from '~/entities/series';
import { graphqlClientError } from '~/server/route-test-utils';
import {
  getSeriesCreateError,
  getSeriesReorderError,
  getSeriesSaveError,
} from './series-save-error.server';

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

describe('getSeriesReorderError', () => {
  it('글 id가 시리즈와 다르면 INVALID_INPUT을 돌려준다', () => {
    expect(
      getSeriesReorderError(
        graphqlClientError('story ids do not match series'),
      ),
    ).toBe(SERIES_ERROR.INVALID_INPUT);
  });

  it('시리즈가 없거나 주인이 아니면 NOT_FOUND를 돌려준다', () => {
    expect(
      getSeriesReorderError(
        graphqlClientError('series not found or not owned'),
      ),
    ).toBe(SERIES_ERROR.NOT_FOUND);
  });

  it.each([
    ['모르는 문구', graphqlClientError('permission denied')],
    ['GraphQL 에러가 아닐 때', new Error('story ids do not match series')],
    ['에러가 아닌 값', 'series not found or not owned'],
  ])('%s면 null을 돌려준다', (_, error) => {
    expect(getSeriesReorderError(error)).toBeNull();
  });
});

describe('getSeriesCreateError', () => {
  it('시리즈 개수 상한이면 LIMIT_REACHED를 돌려준다', () => {
    expect(
      getSeriesCreateError(graphqlClientError('series limit reached')),
    ).toBe(SERIES_ERROR.LIMIT_REACHED);
  });

  it.each([
    ['모르는 문구', graphqlClientError('permission denied')],
    ['시리즈 글 상한 문구', graphqlClientError('series is full')],
    ['GraphQL 에러가 아닐 때', new Error('series limit reached')],
  ])('%s면 null을 돌려준다', (_, error) => {
    expect(getSeriesCreateError(error)).toBeNull();
  });
});
