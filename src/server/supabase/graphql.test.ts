// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createRepository } from './graphql.server';

const { GraphQLClientMock, requestMock } = vi.hoisted(() => {
  const requestMock = vi.fn();
  const GraphQLClientMock = vi.fn(function (this: { request: unknown }) {
    this.request = requestMock;
  });

  return { GraphQLClientMock, requestMock };
});

vi.mock('graphql-request', () => ({ GraphQLClient: GraphQLClientMock }));

describe('createRepository', () => {
  beforeEach(() => {
    GraphQLClientMock.mockClear();
    requestMock.mockReset();
  });

  it('Supabase graphql endpoint와 apikey 헤더로 클라이언트를 만든다', () => {
    createRepository(() => ({}))({
      url: 'https://project.supabase.co',
      apiKey: 'anon-key',
    });

    expect(GraphQLClientMock).toHaveBeenCalledWith(
      'https://project.supabase.co/graphql/v1',
      { headers: { apikey: 'anon-key' } },
    );
  });

  it('accessToken이 있으면 Authorization 헤더를 추가한다', () => {
    createRepository(() => ({}))({
      url: 'https://project.supabase.co',
      apiKey: 'anon-key',
      accessToken: 'jwt',
    });

    expect(GraphQLClientMock).toHaveBeenCalledWith(
      'https://project.supabase.co/graphql/v1',
      { headers: { apikey: 'anon-key', Authorization: 'Bearer jwt' } },
    );
  });

  it('factory에 클라이언트의 request를 넘기고 그 결과를 돌려준다', async () => {
    requestMock.mockResolvedValue({ story: { id: '1' } });

    const useStoryRepository = createRepository((request) => ({
      fetchStory: (id: string) => request('query', { id }),
    }));

    const repository = useStoryRepository({ url: 'u', apiKey: 'k' });

    await expect(repository.fetchStory('1')).resolves.toEqual({
      story: { id: '1' },
    });
    expect(requestMock).toHaveBeenCalledWith('query', { id: '1' });
    expect(requestMock.mock.contexts[0]).toBe(
      GraphQLClientMock.mock.instances[0],
    );
  });
});
