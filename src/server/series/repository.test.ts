// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { CREATE_SERIES_GQL } from './gql/create-series';
import { DELETE_SERIES_GQL } from './gql/delete-series';
import { FETCH_SERIES_DETAIL_GQL } from './gql/fetch-series-detail';
import { FETCH_SERIES_IMAGE_URLS_GQL } from './gql/fetch-series-image-urls';
import { FETCH_SERIES_LIST_GQL } from './gql/fetch-series-list';
import { FETCH_SERIES_OPTIONS_GQL } from './gql/fetch-series-options';
import { FETCH_SERIES_OWNER_GQL } from './gql/fetch-series-owner';
import { FETCH_SERIES_STORY_IDS_GQL } from './gql/fetch-series-story-ids';
import { FETCH_SERIES_SUMMARIES_GQL } from './gql/fetch-series-summaries';
import { REORDER_SERIES_STORIES_GQL } from './gql/reorder-series-stories';
import { UPDATE_SERIES_GQL } from './gql/update-series';
import { createSeriesRepository } from './repository.server';

const { requestMock } = vi.hoisted(() => ({ requestMock: vi.fn() }));

vi.mock('graphql-request', async (importOriginal) => ({
  ...(await importOriginal<typeof import('graphql-request')>()),
  GraphQLClient: vi.fn(function (this: { request: unknown }) {
    this.request = requestMock;
  }),
}));

const node = (id: string) => ({ id, title: `title ${id}` });

const repository = () =>
  createSeriesRepository({ url: 'https://project.supabase.co', apiKey: 'k' });

describe('createSeriesRepository', () => {
  beforeEach(() => {
    requestMock.mockReset();
  });

  describe('getSeriesOwner', () => {
    it('id로 조회해서 첫 번째 node를 돌려준다', async () => {
      const owner = { id: '1', user_key: 'user-1' };
      requestMock.mockResolvedValue({
        seriesCollection: { edges: [{ node: owner }] },
      });

      await expect(repository().getSeriesOwner('1')).resolves.toEqual(owner);
      expect(requestMock).toHaveBeenCalledWith(FETCH_SERIES_OWNER_GQL, {
        id: '1',
      });
    });

    it('없으면 undefined를 돌려준다', async () => {
      requestMock.mockResolvedValue({ seriesCollection: { edges: [] } });

      await expect(repository().getSeriesOwner('1')).resolves.toBeUndefined();
    });

    it('주인 확인 쿼리는 시리즈의 글 목록을 가져오지 않는다', () => {
      expect(FETCH_SERIES_OWNER_GQL).not.toContain('storiesCollection');
    });
  });

  describe('getSeriesStoryIds', () => {
    it('시리즈 글 id를 받은 순서대로 돌려준다', async () => {
      requestMock.mockResolvedValue({
        seriesCollection: {
          edges: [
            {
              node: {
                storiesCollection: {
                  edges: [{ node: { id: 's2' } }, { node: { id: 's1' } }],
                },
              },
            },
          ],
        },
      });

      await expect(repository().getSeriesStoryIds('1')).resolves.toEqual([
        's2',
        's1',
      ]);
      expect(requestMock).toHaveBeenCalledWith(FETCH_SERIES_STORY_IDS_GQL, {
        id: '1',
      });
    });

    it.each([
      ['시리즈가 없으면', { seriesCollection: { edges: [] } }],
      ['결과가 null이면', { seriesCollection: null }],
      [
        '글 목록이 null이면',
        {
          seriesCollection: { edges: [{ node: { storiesCollection: null } }] },
        },
      ],
    ])('%s 빈 배열을 돌려준다', async (_, response) => {
      requestMock.mockResolvedValue(response);

      await expect(repository().getSeriesStoryIds('1')).resolves.toEqual([]);
    });
  });

  describe('getSeriesDetail', () => {
    it('id로 조회해서 첫 번째 node를 돌려준다', async () => {
      requestMock.mockResolvedValue({
        seriesCollection: { edges: [{ node: node('1') }] },
      });

      await expect(repository().getSeriesDetail('1')).resolves.toEqual(
        node('1'),
      );
      expect(requestMock).toHaveBeenCalledWith(FETCH_SERIES_DETAIL_GQL, {
        id: '1',
      });
    });

    it('없으면 undefined를 돌려준다', async () => {
      requestMock.mockResolvedValue({ seriesCollection: { edges: [] } });

      await expect(repository().getSeriesDetail('1')).resolves.toBeUndefined();
    });

    it('결과가 null이면 undefined를 돌려준다', async () => {
      requestMock.mockResolvedValue({ seriesCollection: null });

      await expect(repository().getSeriesDetail('1')).resolves.toBeUndefined();
    });

    it('글을 편 번호, 같으면 만든 순서대로 가져온다', () => {
      expect(FETCH_SERIES_DETAIL_GQL).toMatch(
        /orderBy:\s*\[\s*{\s*series_order:\s*AscNullsLast\s*}\s*{\s*created_at:\s*AscNullsLast\s*}\s*\]/,
      );
    });

    it('글쓴이 이름과 사진을 같이 가져온다', () => {
      expect(FETCH_SERIES_DETAIL_GQL).toMatch(
        /user_profiles\s*{\s*id\s+username\s+avatar_url\s*}/,
      );
    });
  });

  describe('getSeriesList', () => {
    it('작성자의 시리즈를 모두 돌려준다', async () => {
      requestMock.mockResolvedValue({
        seriesCollection: { edges: [{ node: node('1') }, { node: node('2') }] },
      });

      await expect(repository().getSeriesList('u1')).resolves.toEqual([
        node('1'),
        node('2'),
      ]);
      expect(requestMock).toHaveBeenCalledWith(FETCH_SERIES_LIST_GQL, {
        userKey: 'u1',
      });
    });

    it('결과가 null이면 빈 배열을 돌려준다', async () => {
      requestMock.mockResolvedValue({ seriesCollection: null });

      await expect(repository().getSeriesList('u1')).resolves.toEqual([]);
    });
  });

  describe('getSeriesOptions', () => {
    it('작성자의 시리즈를 id·제목만 돌려준다', async () => {
      requestMock.mockResolvedValue({
        seriesCollection: { edges: [{ node: node('1') }, { node: node('2') }] },
      });

      await expect(repository().getSeriesOptions('u1')).resolves.toEqual([
        node('1'),
        node('2'),
      ]);
      expect(requestMock).toHaveBeenCalledWith(FETCH_SERIES_OPTIONS_GQL, {
        userKey: 'u1',
      });
    });

    it('결과가 null이면 빈 배열을 돌려준다', async () => {
      requestMock.mockResolvedValue({ seriesCollection: null });

      await expect(repository().getSeriesOptions('u1')).resolves.toEqual([]);
    });

    it('id와 제목만 조회하고 글 목록은 가져오지 않는다', () => {
      const fields = FETCH_SERIES_OPTIONS_GQL.match(/node\s*{([^}]*)}/)?.[1];

      expect(fields?.split(/\s+/).filter(Boolean)).toEqual(['id', 'title']);
      expect(FETCH_SERIES_OPTIONS_GQL).not.toContain('storiesCollection');
    });

    it('관리 화면과 같은 순서(최근 만든 순)로 조회한다', () => {
      expect(FETCH_SERIES_OPTIONS_GQL).toMatch(
        /orderBy:\s*\[\s*{\s*created_at:\s*DescNullsLast\s*}\s*,\s*{\s*id:\s*DescNullsLast\s*}\s*\]/,
      );
    });
  });

  describe('getSeriesSummaries', () => {
    const summary = (id: string, totalCount: number) => ({
      id,
      title: `title ${id}`,
      thumbnail_url: null,
      storiesCollection: { totalCount },
    });

    it('작성자의 시리즈 요약을 받은 순서대로 돌려준다', async () => {
      requestMock.mockResolvedValue({
        seriesCollection: {
          edges: [{ node: summary('1', 3) }, { node: summary('2', 0) }],
        },
      });

      await expect(repository().getSeriesSummaries('u1')).resolves.toEqual([
        summary('1', 3),
        summary('2', 0),
      ]);
      expect(requestMock).toHaveBeenCalledWith(FETCH_SERIES_SUMMARIES_GQL, {
        userKey: 'u1',
      });
    });

    it('결과가 null이면 빈 배열을 돌려준다', async () => {
      requestMock.mockResolvedValue({ seriesCollection: null });

      await expect(repository().getSeriesSummaries('u1')).resolves.toEqual([]);
    });

    it('글은 목록 대신 totalCount로 개수만 센다', () => {
      expect(FETCH_SERIES_SUMMARIES_GQL).toMatch(
        /storiesCollection\s*{\s*totalCount\s*}/,
      );
    });

    it('관리 화면과 같은 순서(최근 만든 순)로 조회한다', () => {
      expect(FETCH_SERIES_SUMMARIES_GQL).toMatch(
        /orderBy:\s*\[\s*{\s*created_at:\s*DescNullsLast\s*}\s*,\s*{\s*id:\s*DescNullsLast\s*}\s*\]/,
      );
    });
  });

  describe('getSeriesImageUrls', () => {
    it('기본값(first 100, after null)으로 이미지 주소만 조회한다', async () => {
      requestMock.mockResolvedValue({
        seriesCollection: {
          edges: [{ node: { thumbnail_url: '/images/u1/a.png' } }],
          pageInfo: { endCursor: 'c1', hasNextPage: true },
        },
      });

      await expect(repository().getSeriesImageUrls()).resolves.toEqual({
        series: [{ thumbnail_url: '/images/u1/a.png' }],
        nextCursor: 'c1',
        hasNextPage: true,
      });
      expect(requestMock).toHaveBeenCalledWith(FETCH_SERIES_IMAGE_URLS_GQL, {
        first: 100,
        after: null,
      });
    });
  });

  describe('createSeries', () => {
    it('이미지가 없으면 null로 저장하고 첫 레코드를 돌려준다', async () => {
      requestMock.mockResolvedValue({
        insertIntoseriesCollection: { records: [node('1')] },
      });

      await expect(repository().createSeries({ title: 't' })).resolves.toEqual(
        node('1'),
      );
      expect(requestMock).toHaveBeenCalledWith(CREATE_SERIES_GQL, {
        title: 't',
        thumbnailUrl: null,
      });
    });

    it('이미지 주소를 함께 저장한다', async () => {
      requestMock.mockResolvedValue({
        insertIntoseriesCollection: { records: [node('1')] },
      });

      await repository().createSeries({
        title: 't',
        thumbnailUrl: '/images/u1/a.png',
      });

      expect(requestMock).toHaveBeenCalledWith(CREATE_SERIES_GQL, {
        title: 't',
        thumbnailUrl: '/images/u1/a.png',
      });
    });

    it('저장된 레코드가 없으면 null을 돌려준다', async () => {
      requestMock.mockResolvedValue({
        insertIntoseriesCollection: { records: [] },
      });

      await expect(
        repository().createSeries({ title: 't' }),
      ).resolves.toBeNull();
    });
  });

  describe('updateSeries', () => {
    beforeEach(() => {
      requestMock.mockResolvedValue({
        updateseriesCollection: { records: [node('1')] },
      });
    });

    it.each([
      ['제목만', { title: 't' }, { title: 't' }],
      [
        '이미지만',
        { thumbnailUrl: '/images/u1/a.png' },
        { thumbnail_url: '/images/u1/a.png' },
      ],
      ['이미지 지우기', { thumbnailUrl: null }, { thumbnail_url: null }],
      [
        '둘 다',
        { title: 't', thumbnailUrl: null },
        { title: 't', thumbnail_url: null },
      ],
    ])('%s 보내면 보낸 값만 바꾼다', async (_, input, set) => {
      await expect(
        repository().updateSeries({ id: '1', ...input }),
      ).resolves.toEqual(node('1'));
      expect(requestMock).toHaveBeenCalledWith(UPDATE_SERIES_GQL, {
        id: '1',
        set,
      });
    });

    it('수정된 레코드가 없으면 null을 돌려준다', async () => {
      requestMock.mockResolvedValue({
        updateseriesCollection: { records: [] },
      });

      await expect(
        repository().updateSeries({ id: '1', title: 't' }),
      ).resolves.toBeNull();
    });
  });

  describe('deleteSeries', () => {
    it('삭제된 레코드를 돌려준다', async () => {
      requestMock.mockResolvedValue({
        deleteFromseriesCollection: { records: [{ id: '1' }] },
      });

      await expect(repository().deleteSeries('1')).resolves.toEqual({
        id: '1',
      });
      expect(requestMock).toHaveBeenCalledWith(DELETE_SERIES_GQL, { id: '1' });
    });

    it('삭제된 레코드가 없으면 null을 돌려준다', async () => {
      requestMock.mockResolvedValue({
        deleteFromseriesCollection: { records: [] },
      });

      await expect(repository().deleteSeries('1')).resolves.toBeNull();
    });
  });

  describe('reorderSeriesStories', () => {
    it('DB 함수에 글 id 목록을 넘기고 바뀐 순서를 돌려준다', async () => {
      requestMock.mockResolvedValue({
        reorder_series_stories: {
          edges: [
            { node: { id: 's2', series_order: 1 } },
            { node: { id: 's1', series_order: 2 } },
          ],
        },
      });

      await expect(
        repository().reorderSeriesStories({
          seriesId: 'series-1',
          storyIds: ['s2', 's1'],
        }),
      ).resolves.toEqual([
        { id: 's2', series_order: 1 },
        { id: 's1', series_order: 2 },
      ]);
      expect(requestMock).toHaveBeenCalledWith(REORDER_SERIES_STORIES_GQL, {
        seriesId: 'series-1',
        storyIds: ['s2', 's1'],
      });
    });
  });
});
