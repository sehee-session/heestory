import { GoToMyPageButton } from '~/features/go-to-my-page';
import { SignOutForm } from '~/features/sign-out';
import { WriteStoryButton } from '~/features/write-story';
import { Header } from '~/shared/ui';

type SiteHeaderProps = {
  text: string;
  showMyPage?: boolean;
};

export const SiteHeader = ({ text, showMyPage = false }: SiteHeaderProps) => (
  <Header
    text={text}
    actions={[
      <WriteStoryButton key="write" />,
      showMyPage && <GoToMyPageButton key="user-detail" />,
      <SignOutForm key="sign-out" />,
    ]}
  />
);
