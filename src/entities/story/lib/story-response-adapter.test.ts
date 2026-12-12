import { afterEach, describe, expect, it, vi } from 'vitest';

import type { StoryResponse } from '../model/response';
import {
  storyListItemAdapter,
  storyResponseAdapter,
} from './story-response-adapter';

const storyResponse: StoryResponse = {
  id: 'story-1',
  thumbnail_url: 'https://example.com/thumb.png',
  title: 'title',
  summary: 'summary',
  content: '# content',
  user_key: 'user-1',
  user_profiles: {
    id: 'user-1',
    username: 'heestory',
    avatar_url: null,
    intro: '개발 이야기를 씁니다.',
  },
  created_at: '2026-01-02T03:04:05.000Z',
  updated_at: '2026-02-03T04:05:06.000Z',
};

describe('storyResponseAdapter', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('snake_case 응답을 Story 엔티티로 변환한다', () => {
    expect(storyResponseAdapter(storyResponse)).toEqual({
      id: 'story-1',
      thumbnailUrl: 'https://example.com/thumb.png',
      title: 'title',
      summary: 'summary',
      content: '# content',
      seriesId: null,
      series: null,
      userKey: 'user-1',
      userProfiles: {
        id: 'user-1',
        username: 'heestory',
        avatarUrl: null,
        intro: '개발 이야기를 씁니다.',
      },
      createdAt: new Date('2026-01-02T03:04:05.000Z'),
      updatedAt: new Date('2026-02-03T04:05:06.000Z'),
    });
  });

  it('목록용 어댑터는 응답에 본문이 있어도 content를 만들지 않는다', () => {
    expect(storyListItemAdapter(storyResponse)).not.toHaveProperty('content');
  });

  it('상세 응답의 series_id를 seriesId로 바꾼다', () => {
    expect(
      storyResponseAdapter({ ...storyResponse, series_id: 'series-1' })
        .seriesId,
    ).toBe('series-1');
  });

  it('series_id·series가 없으면(목록 응답) seriesId와 series는 null이다', () => {
    const story = storyResponseAdapter(storyResponse);

    expect(story.seriesId).toBeNull();
    expect(story.series).toBeNull();
  });

  describe('series', () => {
    const seriesResponse = (
      storyIds: string[],
    ): NonNullable<StoryResponse['series']> => ({
      id: 'series-1',
      title: '회고록',
      thumbnail_url: '/images/series.png',
      storiesCollection: {
        edges: storyIds.map((id) => ({ node: { id, title: `${id} 제목` } })),
      },
    });

    const seriesOf = (storyIds: string[]) =>
      storyResponseAdapter({
        ...storyResponse,
        series: seriesResponse(storyIds),
      }).series;

    it('시리즈 정보와 지금 글의 번호, 전체 글 수, 앞뒤 글을 담는다', () => {
      expect(seriesOf(['story-0', 'story-1', 'story-2'])).toEqual({
        id: 'series-1',
        title: '회고록',
        thumbnailUrl: '/images/series.png',
        number: 2,
        total: 3,
        prev: { id: 'story-0', title: 'story-0 제목', number: 1 },
        next: { id: 'story-2', title: 'story-2 제목', number: 3 },
      });
    });

    it('첫 번째 글이면 이전 글이 없다', () => {
      expect(seriesOf(['story-1', 'story-2'])).toMatchObject({
        number: 1,
        total: 2,
        prev: null,
        next: { id: 'story-2', number: 2 },
      });
    });

    it('마지막 글이면 다음 글이 없다', () => {
      expect(seriesOf(['story-0', 'story-1'])).toMatchObject({
        number: 2,
        total: 2,
        prev: { id: 'story-0', number: 1 },
        next: null,
      });
    });

    it('시리즈에 글이 하나뿐이면 앞뒤 글이 모두 없다', () => {
      expect(seriesOf(['story-1'])).toMatchObject({
        number: 1,
        total: 1,
        prev: null,
        next: null,
      });
    });

    it('시리즈 글 목록에 지금 글이 없으면 null이다', () => {
      expect(seriesOf(['story-0', 'story-2'])).toBeNull();
    });

    it('시리즈 글 목록이 null이면 null이다', () => {
      expect(
        storyResponseAdapter({
          ...storyResponse,
          series: { ...seriesResponse([]), storiesCollection: null },
        }).series,
      ).toBeNull();
    });

    it('시리즈가 null이면 null이다', () => {
      expect(
        storyResponseAdapter({ ...storyResponse, series: null }).series,
      ).toBeNull();
    });
  });

  it('작성자 정보가 없으면 userProfiles는 null이다', () => {
    const story = storyResponseAdapter({
      ...storyResponse,
      user_profiles: null,
    });

    expect(story.userProfiles).toBeNull();
  });

  it('응답이 null이면 빈 값과 현재 시각으로 채운다', () => {
    const now = new Date('2026-12-01T00:00:00.000Z');
    vi.useFakeTimers({ now });

    expect(storyResponseAdapter(null)).toEqual({
      id: '',
      thumbnailUrl: null,
      title: '',
      summary: '',
      content: '',
      seriesId: null,
      series: null,
      userKey: '',
      userProfiles: null,
      createdAt: now,
      updatedAt: now,
    });
  });
});
