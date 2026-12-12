// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { CREATE_STORY_GQL } from './gql/create-story';
import { DELETE_STORY_GQL } from './gql/delete-story';
import { FETCH_STORY_GQL } from './gql/fetch-story';
import { FETCH_STORY_DETAIL_GQL } from './gql/fetch-story-detail';
import { FETCH_STORY_IMAGE_URLS_GQL } from './gql/fetch-story-image-urls';
import { FETCH_STORY_LIST_GQL } from './gql/fetch-story-list';
import { createStoryRepository } from './repository.server';
import { UPDATE_STORY_GQL } from './gql/update-story';

const { requestMock } = vi.hoisted(() => ({ requestMock: vi.fn() }));

vi.mock('graphql-request', async (importOriginal) => ({
  ...(await importOriginal<typeof import('graphql-request')>()),
  GraphQLClient: vi.fn(function (this: { request: unknown }) {
    this.request = requestMock;
  }),
}));

const node = (id: string) => ({ id, title: `title ${id}` });

const repository = () =>
  createStoryRepository({ url: 'https://project.supabase.co', apiKey: 'k' });

describe('createStoryRepository', () => {
  beforeEach(() => {
    requestMock.mockReset();
  });

  describe('getStoryById', () => {
    it('id로 조회해서 첫 번째 node를 돌려준다', async () => {
      requestMock.mockResolvedValue({
        storiesCollection: { edges: [{ node: node('1') }] },
      });

      await expect(repository().getStoryById('1')).resolves.toEqual(node('1'));
      expect(requestMock).toHaveBeenCalledWith(FETCH_STORY_GQL, { id: '1' });
    });

    it.each([
      ['결과가 없을 때', { storiesCollection: { edges: [] } }],
      ['collection이 null일 때', { storiesCollection: null }],
    ])('%s undefined를 돌려준다', async (_, response) => {
      requestMock.mockResolvedValue(response);

      await expect(repository().getStoryById('1')).resolves.toBeUndefined();
    });

    it('상세 쿼리는 시리즈 id를 가져온다', () => {
      expect(FETCH_STORY_GQL).toMatch(/\bseries_id\b/);
    });

    it('시리즈 글 목록은 가져오지 않는다', () => {
      expect(FETCH_STORY_GQL).not.toMatch(/\bseries\s*{/);
    });
  });

  describe('getStoryDetail', () => {
    it('글 상세 쿼리로 조회해서 첫 번째 node를 돌려준다', async () => {
      requestMock.mockResolvedValue({
        storiesCollection: { edges: [{ node: node('1') }] },
      });

      await expect(repository().getStoryDetail('1')).resolves.toEqual(
        node('1'),
      );
      expect(requestMock).toHaveBeenCalledWith(FETCH_STORY_DETAIL_GQL, {
        id: '1',
      });
    });

    it.each([
      ['결과가 없을 때', { storiesCollection: { edges: [] } }],
      ['collection이 null일 때', { storiesCollection: null }],
    ])('%s undefined를 돌려준다', async (_, response) => {
      requestMock.mockResolvedValue(response);

      await expect(repository().getStoryDetail('1')).resolves.toBeUndefined();
    });

    it('시리즈의 id·제목·표지와 글 목록(id·제목)을 같이 가져온다', () => {
      expect(FETCH_STORY_DETAIL_GQL).toMatch(
        /series\s*{\s*id\s+title\s+thumbnail_url\s+storiesCollection\b[\s\S]*?node\s*{\s*id\s+title\s*}/,
      );
    });

    it('시리즈 글 목록은 시리즈 상세와 같은 순서(편 번호 → 만든 시간)로 가져온다', () => {
      expect(FETCH_STORY_DETAIL_GQL).toMatch(
        /orderBy:\s*\[\s*{\s*series_order:\s*AscNullsLast\s*}\s*{\s*created_at:\s*AscNullsLast\s*}\s*\]/,
      );
    });

    it('글쓴이 정보와 시리즈 id도 글 조회와 같이 가져온다', () => {
      expect(FETCH_STORY_DETAIL_GQL).toMatch(
        /user_profiles\s*{\s*id\s+username\s+avatar_url\s+intro\s*}/,
      );
      expect(FETCH_STORY_DETAIL_GQL).toMatch(/\bseries_id\b/);
    });
  });

  describe('getStoryImageUrls', () => {
    const imageNode = { thumbnail_url: '/images/a.png', content: '본문' };

    it('기본값(first 100, after null)으로 썸네일과 본문만 조회한다', async () => {
      requestMock.mockResolvedValue({
        storiesCollection: {
          edges: [{ node: imageNode }],
          pageInfo: { endCursor: 'cursor-1', hasNextPage: true },
        },
      });

      await expect(repository().getStoryImageUrls()).resolves.toEqual({
        stories: [imageNode],
        nextCursor: 'cursor-1',
        hasNextPage: true,
      });
      expect(requestMock).toHaveBeenCalledWith(FETCH_STORY_IMAGE_URLS_GQL, {
        first: 100,
        after: null,
      });
    });

    it('id 순서로 정렬해서 조회한다', () => {
      expect(FETCH_STORY_IMAGE_URLS_GQL).toMatch(
        /orderBy:\s*\[\s*{\s*id:\s*AscNullsLast\s*}\s*\]/,
      );
    });
  });

  describe('getStoryList', () => {
    const listResponse = {
      storiesCollection: {
        edges: [{ node: node('1') }, { node: node('2') }],
        pageInfo: { endCursor: 'cursor-2', hasNextPage: true },
      },
    };

    it('기본값(first 10, after null, filter 없음)으로 조회한다', async () => {
      requestMock.mockResolvedValue(listResponse);

      await expect(repository().getStoryList({})).resolves.toEqual({
        stories: [node('1'), node('2')],
        nextCursor: 'cursor-2',
        hasNextPage: true,
      });
      expect(requestMock).toHaveBeenCalledWith(FETCH_STORY_LIST_GQL, {
        first: 10,
        after: null,
        filter: null,
      });
    });

    it('목록 쿼리도 상세 쿼리와 같은 작성자 필드(intro 포함)를 가져온다', () => {
      const authorFields = (query: string) =>
        query
          .match(/user_profiles\s*{([^}]*)}/)?.[1]
          .split(/\s+/)
          .filter(Boolean);

      expect(authorFields(FETCH_STORY_LIST_GQL)).toEqual(
        authorFields(FETCH_STORY_GQL),
      );
      expect(authorFields(FETCH_STORY_LIST_GQL)).toContain('intro');
    });

    it('목록 쿼리는 본문(content)을 가져오지 않는다', () => {
      expect(FETCH_STORY_LIST_GQL).not.toMatch(/\bcontent\b/);
    });

    it('userKey가 있으면 작성자로 필터링한다', async () => {
      requestMock.mockResolvedValue(listResponse);

      await repository().getStoryList({ first: 2, after: 'c1', userKey: 'u1' });

      expect(requestMock).toHaveBeenCalledWith(FETCH_STORY_LIST_GQL, {
        first: 2,
        after: 'c1',
        filter: { user_key: { eq: 'u1' } },
      });
    });
  });

  it('createStory는 생성된 첫 레코드를 돌려준다', async () => {
    requestMock.mockResolvedValue({
      insertIntostoriesCollection: { records: [node('new')] },
    });

    await expect(
      repository().createStory({ title: 't', content: 'c' }),
    ).resolves.toEqual(node('new'));
    expect(requestMock).toHaveBeenCalledWith(CREATE_STORY_GQL, {
      title: 't',
      content: 'c',
      thumbnailUrl: null,
      seriesId: null,
    });
  });

  it('createStory는 썸네일 주소를 함께 저장한다', async () => {
    requestMock.mockResolvedValue({
      insertIntostoriesCollection: { records: [node('new')] },
    });

    await repository().createStory({
      title: 't',
      content: 'c',
      thumbnailUrl: '/images/u1/a.png',
    });

    expect(requestMock).toHaveBeenCalledWith(CREATE_STORY_GQL, {
      title: 't',
      content: 'c',
      thumbnailUrl: '/images/u1/a.png',
      seriesId: null,
    });
  });

  it('createStory는 시리즈 id를 함께 저장한다', async () => {
    requestMock.mockResolvedValue({
      insertIntostoriesCollection: { records: [node('1')] },
    });

    await repository().createStory({
      title: 't',
      content: 'c',
      seriesId: 'series-1',
    });

    expect(requestMock).toHaveBeenCalledWith(CREATE_STORY_GQL, {
      title: 't',
      content: 'c',
      thumbnailUrl: null,
      seriesId: 'series-1',
    });
  });

  describe('updateStory', () => {
    const input = { id: '1', title: 't', content: 'c', userKey: 'u1' };

    it('id와 작성자 조건으로 수정하고 레코드를 돌려준다', async () => {
      requestMock.mockResolvedValue({
        updatestoriesCollection: { records: [node('1')] },
      });

      await expect(repository().updateStory(input)).resolves.toEqual(node('1'));
      expect(requestMock).toHaveBeenCalledWith(UPDATE_STORY_GQL, {
        id: '1',
        userKey: 'u1',
        set: { title: 't', content: 'c' },
      });
    });

    it.each([
      ['주소가 있으면 바꾼다', '/images/u1/a.png'],
      ['null이면 지운다', null],
    ])('thumbnailUrl: %s', async (_, thumbnailUrl) => {
      requestMock.mockResolvedValue({
        updatestoriesCollection: { records: [node('1')] },
      });

      await repository().updateStory({ ...input, thumbnailUrl });

      expect(requestMock).toHaveBeenCalledWith(UPDATE_STORY_GQL, {
        id: '1',
        userKey: 'u1',
        set: { title: 't', content: 'c', thumbnail_url: thumbnailUrl },
      });
    });

    it.each([
      ['id가 있으면 그 시리즈로 바꾼다', 'series-1'],
      ['null이면 시리즈에서 뺀다', null],
    ])('seriesId: %s', async (_, seriesId) => {
      requestMock.mockResolvedValue({
        updatestoriesCollection: { records: [node('1')] },
      });

      await repository().updateStory({ ...input, seriesId });

      expect(requestMock).toHaveBeenCalledWith(UPDATE_STORY_GQL, {
        id: '1',
        userKey: 'u1',
        set: { title: 't', content: 'c', series_id: seriesId },
      });
    });

    it('수정된 레코드가 없으면(작성자가 아니면) null을 돌려준다', async () => {
      requestMock.mockResolvedValue({
        updatestoriesCollection: { records: [] },
      });

      await expect(repository().updateStory(input)).resolves.toBeNull();
    });
  });

  describe('deleteStory', () => {
    it('삭제된 레코드를 돌려준다', async () => {
      requestMock.mockResolvedValue({
        deleteFromstoriesCollection: { records: [{ id: '1' }] },
      });

      await expect(repository().deleteStory('1')).resolves.toEqual({
        id: '1',
      });
      expect(requestMock).toHaveBeenCalledWith(DELETE_STORY_GQL, { id: '1' });
    });

    it('삭제된 레코드가 없으면 null을 돌려준다', async () => {
      requestMock.mockResolvedValue({
        deleteFromstoriesCollection: { records: [] },
      });

      await expect(repository().deleteStory('1')).resolves.toBeNull();
    });
  });
});
