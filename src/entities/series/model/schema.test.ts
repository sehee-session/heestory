import { describe, expect, it } from 'vitest';

import { createSeriesSchema } from './create-series-schema';
import { reorderSeriesSchema } from './reorder-series-schema';
import { SERIES_TITLE_MAX_LENGTH } from './series-title-schema';
import { updateSeriesSchema } from './update-series-schema';

const uuid = '3f6c2a8e-5b1d-4c7a-9e2f-1a2b3c4d5e6f';
const otherUuid = '9a8b7c6d-5e4f-4a3b-8c2d-1e0f9a8b7c6d';
const imageUrl = `/images/${uuid}/${otherUuid}.png`;

describe('createSeriesSchema', () => {
  it('제목 앞뒤 공백을 빼고 통과한다', () => {
    expect(createSeriesSchema.parse({ title: '  디자인 시스템  ' })).toEqual({
      title: '디자인 시스템',
    });
  });

  it(`제목은 ${SERIES_TITLE_MAX_LENGTH}자까지 통과한다`, () => {
    const title = 'a'.repeat(SERIES_TITLE_MAX_LENGTH);

    expect(createSeriesSchema.safeParse({ title }).success).toBe(true);
  });

  it.each([
    ['빈 제목', { title: '' }],
    ['공백만 있는 제목', { title: '   ' }],
    ['너무 긴 제목', { title: 'a'.repeat(SERIES_TITLE_MAX_LENGTH + 1) }],
    ['제목 없음', {}],
  ])('%s 은 실패한다', (_, input) => {
    expect(createSeriesSchema.safeParse(input).success).toBe(false);
  });

  it.each([
    ['업로드 주소', imageUrl],
    ['null', null],
  ])('이미지가 %s 이면 통과한다', (_, thumbnailUrl) => {
    expect(
      createSeriesSchema.safeParse({ title: 't', thumbnailUrl }).success,
    ).toBe(true);
  });

  it('업로드 주소가 아닌 이미지는 실패한다', () => {
    expect(
      createSeriesSchema.safeParse({
        title: 't',
        thumbnailUrl: 'https://evil.test/a.png',
      }).success,
    ).toBe(false);
  });
});

describe('updateSeriesSchema', () => {
  it.each([
    ['제목만', { title: 't' }],
    ['이미지만', { thumbnailUrl: imageUrl }],
    ['이미지 지우기', { thumbnailUrl: null }],
  ])('%s 보내면 통과한다', (_, input) => {
    expect(updateSeriesSchema.safeParse(input).success).toBe(true);
  });

  it.each([
    ['아무것도 없음', {}],
    ['공백만 있는 제목', { title: '   ' }],
  ])('%s 은 실패한다', (_, input) => {
    expect(updateSeriesSchema.safeParse(input).success).toBe(false);
  });
});

describe('reorderSeriesSchema', () => {
  it('글 id 목록을 순서대로 통과시킨다', () => {
    expect(reorderSeriesSchema.parse({ storyIds: [otherUuid, uuid] })).toEqual({
      storyIds: [otherUuid, uuid],
    });
  });

  it.each([
    ['빈 목록', { storyIds: [] }],
    ['중복된 id', { storyIds: [uuid, uuid] }],
    ['uuid가 아닌 id', { storyIds: ['abc'] }],
    ['목록 없음', {}],
  ])('%s 은 실패한다', (_, input) => {
    expect(reorderSeriesSchema.safeParse(input).success).toBe(false);
  });
});
