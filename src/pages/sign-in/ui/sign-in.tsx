import { createPageMeta } from '~/shared/lib';
import { SignInForm } from '~/features/sign-in';
import { requireGuest } from '~/server/auth/require-guest.server';
import type { Route } from './+types/sign-in';
import { StatusUI } from '~/widgets/status-page';

export const meta = () =>
  createPageMeta({
    title: '로그인',
    description: 'GitHub 계정으로 로그인하세요.',
  });

export const loader = async ({ request, context }: Route.LoaderArgs) => {
  requireGuest(request, context);
};

export const Page = () => (
  <StatusUI
    code="401"
    title="로그인이 필요합니다."
    description="이 페이지를 이용하려면 로그인해 주세요."
    actions={<SignInForm />}
  />
);

export default Page;
