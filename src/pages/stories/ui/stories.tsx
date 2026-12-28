import { Tabs, VisuallyHidden } from '@sehee-design/react';
import { createPageMeta } from '~/shared/lib';
import { Icon } from '~/shared/ui';
import { SiteFooter } from '~/widgets/footer';
import { SiteHeader } from '~/widgets/header';
import { InfiniteStoryList } from '~/widgets/story-list';
import * as styles from './stories.css';

export const meta = () =>
  createPageMeta({
    title: '글 목록',
    description: '개발자들의 이야기와 경험을 둘러보세요.',
  });

const TAB = { LATEST: 'latest' } as const;

const tabs = [{ label: '최신순', value: TAB.LATEST, icon: 'latest' }] as const;

const Page = () => {
  return (
    <>
      <SiteHeader text="stories" showMyPage />
      <main>
        <h1>
          <VisuallyHidden>글 목록</VisuallyHidden>
        </h1>
        <Tabs.Root defaultValue={TAB.LATEST} className={styles.tabs}>
          <Tabs.List>
            {tabs.map(({ label, value, icon }) => (
              <Tabs.Tab key={value} value={value} className={styles.tab}>
                {<Icon icon={icon} size={16} />} {label}
              </Tabs.Tab>
            ))}
          </Tabs.List>
          <Tabs.Panel value={TAB.LATEST}>
            <InfiniteStoryList showAuthor />
          </Tabs.Panel>
        </Tabs.Root>
      </main>
      <SiteFooter />
    </>
  );
};

export default Page;
