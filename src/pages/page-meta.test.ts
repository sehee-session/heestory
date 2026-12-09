// @vitest-environment node
import type { MetaDescriptor } from 'react-router';
import { describe, expect, it } from 'vitest';

import type { Story } from '~/entities/story';
import { meta as rootMeta } from '~/root';

import { meta as editStoryMeta } from './edit-story/ui/edit-story';
import { meta as editUserMeta } from './edit-user/ui/edit-user';
import { meta as manageSeriesMeta } from './manage-series/ui/manage-series';
import { meta as notFoundMeta } from './not-found/ui/not-found';
import { meta as signInMeta } from './sign-in/ui/sign-in';
import { meta as storiesMeta } from './stories/ui/stories';
import { meta as storyMeta } from './story/ui/story';
import { meta as userMeta } from './user/ui/user';
import { meta as writeStoryMeta } from './write-story/ui/write-story';

const ORIGIN = 'https://heestory.test';

const story: Story = {
  id: 's1',
  thumbnailUrl: '/images/u1/00000000-0000-0000-0000-000000000000.png',
  title: '첫 글',
  summary: '첫 글 요약',
  content: '본문',
  seriesId: null,
  series: null,
  userKey: 'u1',
  userProfiles: { id: 'u1', username: 'hee', avatarUrl: null, intro: null },
  createdAt: new Date('2026-01-01T00:00:00.000Z'),
  updatedAt: new Date('2026-01-02T00:00:00.000Z'),
};

const callMeta = (
  fn: (args: never) => MetaDescriptor[],
  args: Record<string, unknown> = {},
) => fn({ params: {}, location: {}, matches: [], ...args } as never);

type Descriptor = Record<string, unknown>;

const titleOf = (descriptors: MetaDescriptor[]) =>
  (descriptors as Descriptor[]).find((d) => 'title' in d)?.title;

const contentOf = (descriptors: MetaDescriptor[], key: string) =>
  (descriptors as Descriptor[]).find(
    (d) => d.name === key || d.property === key,
  )?.content;

describe('페이지 제목과 설명', () => {
  it.each([
    ['홈', storiesMeta, {}, '글 목록 | Heestory'],
    ['글쓰기', writeStoryMeta, {}, '글쓰기 | Heestory'],
    ['글 수정', editStoryMeta, {}, '글 수정 | Heestory'],
    [
      '프로필',
      userMeta,
      { params: { username: 'hee' } },
      'hee의 글 | Heestory',
    ],
    ['프로필 수정', editUserMeta, {}, '프로필 수정 | Heestory'],
    ['시리즈 관리', manageSeriesMeta, {}, '시리즈 관리 | Heestory'],
    ['로그인', signInMeta, {}, '로그인 | Heestory'],
    ['404', notFoundMeta, {}, '존재하지 않는 페이지 | Heestory'],
  ] as const)('%s 화면은 한국어 제목과 설명이 있다', (_, fn, args, title) => {
    const descriptors = callMeta(fn as never, args);

    expect(titleOf(descriptors)).toBe(title);
    expect(contentOf(descriptors, 'description')).toMatch(/[가-힣]/);
    expect(contentOf(descriptors, 'description')).not.toMatch(
      /Explore|Write|Edit/,
    );
  });
});

describe('글 상세 meta', () => {
  const descriptors = callMeta(storyMeta as never, {
    params: { id: story.id },
    loaderData: { story, origin: ORIGIN },
  });

  it('글 제목이 페이지 제목이고 요약이 설명이다', () => {
    expect(titleOf(descriptors)).toBe('첫 글 | Heestory');
    expect(contentOf(descriptors, 'description')).toBe('첫 글 요약');
  });

  it('공유 미리보기용 OG 태그를 절대 주소로 만든다', () => {
    expect(contentOf(descriptors, 'og:type')).toBe('article');
    expect(contentOf(descriptors, 'og:site_name')).toBe('Heestory');
    expect(contentOf(descriptors, 'og:title')).toBe('첫 글');
    expect(contentOf(descriptors, 'og:description')).toBe('첫 글 요약');
    expect(contentOf(descriptors, 'og:url')).toBe(`${ORIGIN}/stories/s1`);
    expect(contentOf(descriptors, 'og:image')).toBe(
      `${ORIGIN}${story.thumbnailUrl}`,
    );
    expect(contentOf(descriptors, 'og:locale')).toBe('ko_KR');
    expect(contentOf(descriptors, 'twitter:card')).toBe('summary_large_image');
    expect(contentOf(descriptors, 'article:published_time')).toBe(
      '2026-01-01T00:00:00.000Z',
    );
    expect(contentOf(descriptors, 'article:modified_time')).toBe(
      '2026-01-02T00:00:00.000Z',
    );
    expect(descriptors).toContainEqual({
      tagName: 'link',
      rel: 'canonical',
      href: `${ORIGIN}/stories/s1`,
    });
  });

  it('loader가 실패해 데이터가 없으면 오류 없이 빈 meta를 돌려준다', () => {
    expect(
      callMeta(storyMeta as never, {
        params: { id: story.id },
        loaderData: undefined,
        error: new Error('not found'),
      }),
    ).toEqual([]);
  });

  it('썸네일이 이미 전체 주소면 그대로 쓴다', () => {
    const thumbnailUrl = 'https://cdn.example.com/a.gif';
    const absolute = callMeta(storyMeta as never, {
      params: { id: story.id },
      loaderData: { story: { ...story, thumbnailUrl }, origin: ORIGIN },
    });

    expect(contentOf(absolute, 'og:image')).toBe(thumbnailUrl);
  });

  it('썸네일이 없으면 og:image 없이 작은 카드로 보인다', () => {
    const noImage = callMeta(storyMeta as never, {
      params: { id: story.id },
      loaderData: { story: { ...story, thumbnailUrl: null }, origin: ORIGIN },
    });

    expect(contentOf(noImage, 'og:image')).toBeUndefined();
    expect(contentOf(noImage, 'twitter:card')).toBe('summary');
  });

  it('요약이 비어 있으면 기본 설명을 쓴다', () => {
    const noSummary = callMeta(storyMeta as never, {
      params: { id: story.id },
      loaderData: { story: { ...story, summary: '' }, origin: ORIGIN },
    });

    expect(contentOf(noSummary, 'description')).toBe('hee의 개발 이야기');
    expect(contentOf(noSummary, 'og:description')).toBe('hee의 개발 이야기');
  });
});

describe('root meta', () => {
  it('오류가 없으면 사이트 이름이 제목이다', () => {
    expect(titleOf(callMeta(rootMeta as never))).toBe('Heestory');
  });

  it('응답 오류 화면은 상태 코드가 들어간 제목이다', () => {
    const error = {
      status: 404,
      statusText: 'Not Found',
      internal: false,
      data: '',
    };

    expect(titleOf(callMeta(rootMeta as never, { error }))).toBe(
      '404 오류 | Heestory',
    );
  });

  it('예상하지 못한 오류 화면은 "오류" 제목이다', () => {
    expect(
      titleOf(callMeta(rootMeta as never, { error: new Error('boom') })),
    ).toBe('오류 | Heestory');
  });
});
