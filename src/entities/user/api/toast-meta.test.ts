import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { createQueryWrapper } from '~/shared/config/test-utils';

import { useEditUserIntro } from './use-edit-user-intro';
import { useWithdrawal } from './use-withdrawal';
import { useSignIn } from './use-sign-in';

vi.mock('~/shared/api/fetcher', () => ({
  fetcher: {
    post: vi.fn(),
    patch: vi.fn(),
    delete: vi.fn(),
  },
}));

describe.each([
  [
    'useEditUserIntro',
    useEditUserIntro,
    '유저 정보를 수정하는 중입니다.',
    '유저 정보가 수정되었습니다',
  ],
  [
    'useWithdrawal',
    useWithdrawal,
    '회원 탈퇴를 처리하는 중입니다.',
    '회원 탈퇴가 완료되었습니다.',
  ],
  ['useSignIn', useSignIn, '로그인하는 중입니다.', 'GitHub로 이동합니다.'],
] as const)('%s 토스트 문구', (_name, useHook, loading, success) => {
  it('처리 중·성공 문구를 mutation에 단다', async () => {
    const { queryClient, Wrapper } = createQueryWrapper();
    const { result } = renderHook(() => useHook(), { wrapper: Wrapper });
    const mutate = result.current.mutateAsync as (
      variables: object,
    ) => Promise<unknown>;

    await mutate({});

    expect(queryClient.getMutationCache().getAll()[0].meta).toEqual({
      toast: { loading, success },
    });
  });
});
