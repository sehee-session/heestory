// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { FETCH_USER_BY_USERNAME_GQL } from './fetch-user-gql';
import { createUserRepository } from './repository';
import { SYNC_USER_PROFILE_GQL } from './sync-profile-gql';
import { UPDATE_USER_INTRO_GQL } from './update-user-intro-gql';

const { requestMock } = vi.hoisted(() => ({ requestMock: vi.fn() }));

vi.mock('graphql-request', async (importOriginal) => ({
  ...(await importOriginal<typeof import('graphql-request')>()),
  GraphQLClient: vi.fn(function (this: { request: unknown }) {
    this.request = requestMock;
  }),
}));

const repository = () =>
  createUserRepository({ url: 'https://project.supabase.co', apiKey: 'k' });

describe('createUserRepository', () => {
  beforeEach(() => {
    requestMock.mockReset();
  });

  it('syncUserProfile은 username과 avatarUrl을 보낸다', async () => {
    requestMock.mockResolvedValue({ sync_user_profile: {} });

    await expect(
      repository().syncUserProfile({ username: 'hee', avatarUrl: null }),
    ).resolves.toBeUndefined();
    expect(requestMock).toHaveBeenCalledWith(SYNC_USER_PROFILE_GQL, {
      username: 'hee',
      avatarUrl: null,
    });
  });

  describe('fetchUser', () => {
    it('username으로 조회해서 첫 번째 사용자를 돌려준다', async () => {
      const user = { id: 'u1', username: 'hee' };
      requestMock.mockResolvedValue({
        user_profilesCollection: { edges: [{ node: user }] },
      });

      await expect(repository().fetchUser('hee')).resolves.toEqual(user);
      expect(requestMock).toHaveBeenCalledWith(FETCH_USER_BY_USERNAME_GQL, {
        filter: { username: { eq: 'hee' } },
      });
    });

    it.each([
      ['결과가 없을 때', { user_profilesCollection: { edges: [] } }],
      ['collection이 null일 때', { user_profilesCollection: null }],
    ])('%s undefined를 돌려준다', async (_, response) => {
      requestMock.mockResolvedValue(response);

      await expect(repository().fetchUser('nobody')).resolves.toBeUndefined();
    });
  });

  describe('editUserIntro', () => {
    it('id를 userId로 넘기고 수정된 username을 돌려준다', async () => {
      requestMock.mockResolvedValue({
        updateuser_profilesCollection: { records: [{ username: 'hee' }] },
      });

      await expect(
        repository().editUserIntro({ id: 'u1', intro: 'hello' }),
      ).resolves.toEqual({ username: 'hee' });
      expect(requestMock).toHaveBeenCalledWith(UPDATE_USER_INTRO_GQL, {
        userId: 'u1',
        intro: 'hello',
      });
    });

    it('수정된 레코드가 없으면 undefined를 돌려준다', async () => {
      requestMock.mockResolvedValue({
        updateuser_profilesCollection: { records: [] },
      });

      await expect(
        repository().editUserIntro({ id: 'u1', intro: 'hello' }),
      ).resolves.toBeUndefined();
    });
  });
});
