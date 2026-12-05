import { describe, expect, it } from 'vitest';

import { API_PATHS } from './api-paths';
import { PATHS } from './paths';

describe('PATHS', () => {
  it('페이지 경로를 만든다', () => {
    expect(PATHS.HOME).toBe('/');
    expect(PATHS.STORY.WRITE).toBe('/stories/new');
    expect(PATHS.STORY.DETAIL('abc')).toBe('/stories/abc');
    expect(PATHS.STORY.EDIT('abc')).toBe('/stories/abc/edit');
    expect(PATHS.USERS.DETAIL('hee')).toBe('/users/hee');
    expect(PATHS.USERS.EDIT('hee')).toBe('/users/hee/edit');
    expect(PATHS.USERS.SERIES('hee')).toBe('/users/hee/series');
    expect(PATHS.AUTH.SIGN_IN).toBe('/sign-in');
  });
});

describe('API_PATHS', () => {
  it('API 경로를 만든다', () => {
    expect(API_PATHS.AUTH.SIGN_IN()).toBe('/api/auth/sign-in');
    expect(API_PATHS.AUTH.SIGN_OUT()).toBe('/api/auth/sign-out');
    expect(API_PATHS.AUTH.CALLBACK()).toBe('/api/auth/callback');
    expect(API_PATHS.AUTH.WITHDRAWAL()).toBe('/api/auth/withdrawal');
    expect(API_PATHS.STORY.LIST()).toBe('/api/stories/list');
    expect(API_PATHS.STORY.DETAIL('abc')).toBe('/api/stories/abc');
    expect(API_PATHS.USER.DETAIL('u1')).toBe('/api/users/u1');
    expect(API_PATHS.SERIES.BASE).toBe('/api/series');
    expect(API_PATHS.SERIES.DETAIL('se1')).toBe('/api/series/se1');
    expect(API_PATHS.SERIES.ORDER('se1')).toBe('/api/series/se1/order');
  });
});
