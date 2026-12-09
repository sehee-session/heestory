import { createPageMeta } from '~/shared/lib';
import { data } from 'react-router';
import { StatusUI } from '~/widgets/status-page';

export const meta = () =>
  createPageMeta({
    title: '존재하지 않는 페이지',
    description:
      '페이지가 사라졌거나, 이동되었거나, 처음부터 존재하지 않았을 수 있습니다.',
  });

export const loader = () => data(null, { status: 404 });

const Page = () => (
  <StatusUI
    code="404 Not Found"
    title="존재하지 않는 페이지입니다."
    description="페이지가 사라졌거나, 이동되었거나, 처음부터 존재하지 않았을 수 있습니다. 다시 원하는 곳으로 이동해 보세요."
  />
);

export default Page;
