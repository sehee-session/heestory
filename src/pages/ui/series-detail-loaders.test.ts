// @vitest-environment node
import type { ShouldRevalidateFunctionArgs } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import type { SeriesDetail, SeriesDetailResponse } from '~/entities/series';
import { createSeriesRepository } from '~/server/series/repository.server';
import {
  catchRouteResult,
  createTestContext,
  routeArgs,
  TEST_USER,
} from '~/server/route-test-utils';

import { loader, meta, shouldRevalidate } from './series';

vi.mock('~/server/series/repository.server', () => ({
  createSeriesRepository: vi.fn(),
}));

const SERIES_ID = '1d2e3f4a-5b6c-4d7e-8f9a-0b1c2d3e4f5a';

const response: SeriesDetailResponse = {
  id: SERIES_ID,
  user_key: TEST_USER.id,
  title: '회고록',
  thumbnail_url: null,
  user_profiles: { id: TEST_USER.id, username: 'hee', avatar_url: null },
  storiesCollection: {
    edges: [
      {
        node: {
          id: '5b2c1d4e-8f3a-4b6c-9d7e-1a2b3c4d5e6f',
          title: '1편',
          summary: '요약',
          thumbnail_url: null,
          series_order: 1,
          created_at: '2026-12-01T00:00:00.000Z',
        },
      },
    ],
  },
};

const getSeriesDetail = vi.fn();

const args = ({ id = SERIES_ID }: { id?: string } = {}) =>
  routeArgs<never>({
    request: new Request(`https://heestory.test/series/${id}`),
    params: { id },
    context: createTestContext({ user: null }),
  });

beforeEach(() => {
  getSeriesDetail.mockReset().mockResolvedValue(response);
  vi.mocked(createSeriesRepository).mockReturnValue({
    getSeriesDetail,
  } as unknown as ReturnType<typeof createSeriesRepository>);
});

describe('series 페이지 loader (/series/:id)', () => {
  it('시리즈를 조회해 상세 화면용으로 바꿔 돌려준다 (비로그인도 가능)', async () => {
    const { series } = await loader(args());

    expect(getSeriesDetail).toHaveBeenCalledWith(SERIES_ID);
    expect(series).toEqual({
      id: SERIES_ID,
      userKey: TEST_USER.id,
      title: '회고록',
      thumbnailUrl: null,
      author: { id: TEST_USER.id, username: 'hee', avatarUrl: null },
      stories: [
        {
          id: '5b2c1d4e-8f3a-4b6c-9d7e-1a2b3c4d5e6f',
          title: '1편',
          summary: '요약',
          thumbnailUrl: null,
          seriesOrder: 1,
          createdAt: new Date('2026-12-01T00:00:00.000Z'),
        },
      ],
    });
  });

  it('id가 없으면 400을 throw하고 조회하지 않는다', async () => {
    const result = await catchRouteResult(() => loader(args({ id: '' })));

    expect(result).toMatchObject({
      status: 400,
      body: '시리즈 ID가 필요합니다.',
    });
    expect(getSeriesDetail).not.toHaveBeenCalled();
  });

  it('id가 UUID 모양이 아니면 조회하지 않고 404를 throw한다', async () => {
    const result = await catchRouteResult(() => loader(args({ id: 'abc' })));

    expect(result).toMatchObject({
      status: 404,
      body: '시리즈를 찾을 수 없습니다.',
    });
    expect(getSeriesDetail).not.toHaveBeenCalled();
  });

  it('시리즈가 없으면 404를 throw한다', async () => {
    getSeriesDetail.mockResolvedValue(undefined);

    const result = await catchRouteResult(() => loader(args()));

    expect(result).toMatchObject({
      status: 404,
      body: '시리즈를 찾을 수 없습니다.',
    });
  });
});

describe('series 페이지 meta', () => {
  const series: SeriesDetail = {
    id: SERIES_ID,
    userKey: TEST_USER.id,
    title: '회고록',
    thumbnailUrl: null,
    author: { id: TEST_USER.id, username: 'hee', avatarUrl: null },
    stories: [],
  };

  const callMeta = (loaderData: { series: SeriesDetail } | undefined) =>
    meta({ loaderData } as never);

  it('탭 제목은 시리즈 제목, 설명은 글쓴이와 글 수다', () => {
    const story = {
      id: '5b2c1d4e-8f3a-4b6c-9d7e-1a2b3c4d5e6f',
      title: '1편',
      summary: '',
      thumbnailUrl: null,
      seriesOrder: 1,
      createdAt: new Date('2026-12-01T00:00:00.000Z'),
    };

    expect(
      callMeta({ series: { ...series, stories: [story, story] } }),
    ).toEqual([
      { title: '회고록 | Heestory' },
      { name: 'description', content: 'hee의 시리즈 · 글 2개' },
    ]);
  });

  it('loader가 실패해 데이터가 없으면 아무것도 넣지 않는다', () => {
    expect(callMeta(undefined)).toEqual([]);
  });
});

describe('series 페이지 shouldRevalidate', () => {
  const revalidate = ({
    current,
    next,
    formMethod,
  }: {
    current: string;
    next: string;
    formMethod?: string;
  }) =>
    shouldRevalidate({
      currentUrl: new URL(current, 'https://heestory.test'),
      nextUrl: new URL(next, 'https://heestory.test'),
      formMethod,
      defaultShouldRevalidate: true,
    } as ShouldRevalidateFunctionArgs);

  it.each([
    [
      '1편부터 → 최신부터',
      `/series/${SERIES_ID}`,
      `/series/${SERIES_ID}?sort=desc`,
    ],
    [
      '최신부터 → 1편부터',
      `/series/${SERIES_ID}?sort=desc`,
      `/series/${SERIES_ID}`,
    ],
  ])(
    '같은 시리즈에서 sort만 바뀌면(%s) 다시 조회하지 않는다',
    (_, current, next) => {
      expect(revalidate({ current, next })).toBe(false);
    },
  );

  it('sort 말고 다른 검색값이 바뀌면 기본값대로 다시 조회한다', () => {
    expect(
      revalidate({
        current: `/series/${SERIES_ID}?sort=desc`,
        next: `/series/${SERIES_ID}?sort=desc&q=a`,
      }),
    ).toBe(true);
  });

  it('다른 시리즈로 가면 다시 조회한다', () => {
    expect(
      revalidate({
        current: `/series/${SERIES_ID}`,
        next: '/series/6a7b8c9d-0e1f-4a2b-9c3d-4e5f6a7b8c9d',
      }),
    ).toBe(true);
  });

  it('폼을 제출하면 sort만 바뀌어도 다시 조회한다', () => {
    expect(
      revalidate({
        current: `/series/${SERIES_ID}`,
        next: `/series/${SERIES_ID}?sort=desc`,
        formMethod: 'POST',
      }),
    ).toBe(true);
  });
});
