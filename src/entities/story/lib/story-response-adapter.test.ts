import { afterEach, describe, expect, it, vi } from 'vitest';

import type { StoryResponse } from '../model/response';
import { storyResponseAdapter } from './story-response-adapter';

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

  it('상세 응답의 series_id를 seriesId로 바꾼다', () => {
    expect(
      storyResponseAdapter({ ...storyResponse, series_id: 'series-1' })
        .seriesId,
    ).toBe('series-1');
  });

  it('series_id가 없으면(목록 응답) seriesId는 null이다', () => {
    expect(storyResponseAdapter(storyResponse).seriesId).toBeNull();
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
