import { requireGuest } from '~/shared/auth';
import type { Route } from './+types/sign-in';
import { StatusUI } from './status-page';

export const loader = async ({ request, context }: Route.LoaderArgs) => {
  requireGuest(request, context);
};

const Page = () => (
  <StatusUI
    code="401 UNAUTHORIZED"
    title="로그인이 필요합니다."
    description="이 페이지에 접근하려면 로그인이 필요합니다. GitHub 계정으로 로그인하여 계속 이용해 주세요."
  />
);

export default Page;
