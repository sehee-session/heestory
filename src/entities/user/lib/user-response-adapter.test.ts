import { afterEach, describe, expect, it, vi } from 'vitest';

import type { UserResponse } from '../model/response';
import { userResponseAdapter } from './user-response-adapter';

describe('userResponseAdapter', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('snake_case 응답을 User 엔티티로 변환한다', () => {
    const response = {
      id: 'user-1',
      username: 'heestory',
      avatar_url: 'https://example.com/avatar.png',
      intro: 'hello',
      created_at: '2026-01-02T03:04:05.000Z',
      updated_at: '2026-02-03T04:05:06.000Z',
    } satisfies UserResponse;

    expect(userResponseAdapter(response)).toEqual({
      id: 'user-1',
      username: 'heestory',
      avatarUrl: 'https://example.com/avatar.png',
      intro: 'hello',
      createdAt: new Date('2026-01-02T03:04:05.000Z'),
      updatedAt: new Date('2026-02-03T04:05:06.000Z'),
    });
  });

  it('응답이 null이면 빈 값과 현재 시각으로 채운다', () => {
    const now = new Date('2026-12-01T00:00:00.000Z');
    vi.useFakeTimers({ now });

    expect(userResponseAdapter(null)).toEqual({
      id: '',
      username: '',
      avatarUrl: null,
      intro: null,
      createdAt: now,
      updatedAt: now,
    });
  });
});
