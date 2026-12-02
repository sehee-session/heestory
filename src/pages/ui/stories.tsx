import { createPageMeta } from '~/shared/lib';
import { SignOutForm } from '~/features/sign-out';
import { Icon, Tabs, VisuallyHidden } from '~/shared/ui';
import { Header } from '~/widgets/header';
import { InfiniteStoryList } from '~/widgets/story-list';
import { UserDetailNavigationButton } from './user-detail-navigation';
import { WriteStoryNavigationButton } from './write-story-navigation';

export const meta = () =>
  createPageMeta({
    title: '글 목록',
    description: '개발자들의 이야기와 경험을 둘러보세요.',
  });

const TAB = { LATEST: 'latest' } as const;

const tabs = [{ label: 'Latest', value: TAB.LATEST, icon: 'latest' }] as const;

const Page = () => {
  return (
    <>
      <Header
        text="stories"
        actions={[
          <WriteStoryNavigationButton key="write" />,
          <UserDetailNavigationButton key="user-detail" />,
          <SignOutForm key="sign-out" />,
        ]}
      />
      <main>
        <h1>
          <VisuallyHidden>글 목록</VisuallyHidden>
        </h1>
        <Tabs.Root defaultValue={TAB.LATEST}>
          <Tabs.List>
            {tabs.map(({ label, value, icon }) => (
              <Tabs.Tab key={value} value={value}>
                {<Icon icon={icon} size={16} />} {label}
              </Tabs.Tab>
            ))}
            <Tabs.Indicator />
          </Tabs.List>
          <Tabs.Panel value={TAB.LATEST}>
            <InfiniteStoryList showAuthor />
          </Tabs.Panel>
        </Tabs.Root>
      </main>
    </>
  );
};

export default Page;
