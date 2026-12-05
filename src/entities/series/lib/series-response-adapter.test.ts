import { describe, expect, it } from 'vitest';

import type { SeriesResponse } from '../model/response';
import { seriesResponseAdapter } from './series-response-adapter';

const response: SeriesResponse = {
  id: 'series-1',
  user_key: 'user-1',
  title: '디자인 시스템',
  thumbnail_url: '/images/user-1/a.png',
  created_at: '2026-12-01T00:00:00Z',
  updated_at: '2026-12-02T00:00:00Z',
  storiesCollection: {
    edges: [
      {
        node: {
          id: 'story-1',
          title: '1편',
          summary: '요약',
          thumbnail_url: null,
          series_order: 1,
          created_at: '2026-12-01T01:00:00Z',
        },
      },
    ],
  },
};

describe('seriesResponseAdapter', () => {
  it('DB 응답을 화면에서 쓰는 모양으로 바꾼다', () => {
    expect(seriesResponseAdapter(response)).toEqual({
      id: 'series-1',
      userKey: 'user-1',
      title: '디자인 시스템',
      thumbnailUrl: '/images/user-1/a.png',
      stories: [
        {
          id: 'story-1',
          title: '1편',
          summary: '요약',
          thumbnailUrl: null,
          seriesOrder: 1,
          createdAt: new Date('2026-12-01T01:00:00Z'),
        },
      ],
      createdAt: new Date('2026-12-01T00:00:00Z'),
      updatedAt: new Date('2026-12-02T00:00:00Z'),
    });
  });

  it.each([
    ['null', null],
    ['없음', undefined],
  ])('글 목록이 %s 이면 빈 배열로 둔다', (_, storiesCollection) => {
    expect(
      seriesResponseAdapter({ ...response, storiesCollection }).stories,
    ).toEqual([]);
  });
});
