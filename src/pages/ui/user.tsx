import { createPageMeta } from '~/shared/lib';
import {
  data,
  type ShouldRevalidateFunctionArgs,
  useLoaderData,
  useRouteLoaderData,
  useSearchParams,
} from 'react-router';
import { SeriesGrid, seriesSummaryResponseAdapter } from '~/entities/series';
import { USER_ERROR, UserInfo, userResponseAdapter } from '~/entities/user';
import { createSeriesRepository } from '~/server/series/repository.server';
import { createUserRepository } from '~/server/user/repository.server';
import { SignOutForm } from '~/features/sign-out';
import { PATHS } from '~/shared/constants/paths';
import { createPublicRepository } from '~/server/supabase/repository.server';
import { Button, Icon, Tabs, VisuallyHidden } from '~/shared/ui';
import { Header } from '~/widgets/header';
import { InfiniteStoryList } from '~/widgets/story-list';
import type { Route } from './+types/user';
import * as styles from './user.css';
import { WriteStoryNavigationButton } from './write-story-navigation';

export const meta = ({ params }: Route.MetaArgs) =>
  createPageMeta({
    title: `${params.username}의 글`,
    description: `${params.username}의 개발 이야기와 경험을 둘러보세요.`,
  });

export const loader = async ({ params, context }: Route.LoaderArgs) => {
  const userRepository = createPublicRepository(context, createUserRepository);

  const { username } = params;

  if (!username) {
    throw data(USER_ERROR.USERNAME_REQUIRED.message, {
      status: USER_ERROR.USERNAME_REQUIRED.status,
    });
  }

  const user = await userRepository.fetchUser(username);

  if (!user) {
    throw data(USER_ERROR.NOT_FOUND.message, {
      status: USER_ERROR.NOT_FOUND.status,
    });
  }

  const series = await createPublicRepository(
    context,
    createSeriesRepository,
  ).getSeriesSummaries(user.id);

  return {
    user: userResponseAdapter(user),
    series: series.map(seriesSummaryResponseAdapter),
  };
};

const TAB = { STORIES: 'stories', SERIES: 'series' } as const;

type Tab = (typeof TAB)[keyof typeof TAB];

const tabs = [
  { label: '글', value: TAB.STORIES, icon: 'story' },
  { label: '시리즈', value: TAB.SERIES, icon: 'series' },
] as const;

const toTab = (value: string | null): Tab =>
  value === TAB.SERIES ? TAB.SERIES : TAB.STORIES;

export const shouldRevalidate = ({
  currentUrl,
  nextUrl,
  formMethod,
  defaultShouldRevalidate,
}: ShouldRevalidateFunctionArgs) => {
  if (formMethod || currentUrl.pathname !== nextUrl.pathname) {
    return defaultShouldRevalidate;
  }

  const current = new URLSearchParams(currentUrl.search);
  const next = new URLSearchParams(nextUrl.search);
  current.delete('tab');
  next.delete('tab');

  return current.toString() === next.toString()
    ? false
    : defaultShouldRevalidate;
};

const Page = ({ params }: Route.ComponentProps) => {
  const { user, series } = useLoaderData<typeof loader>();
  const { user: me } = useRouteLoaderData('root');
  const [searchParams, setSearchParams] = useSearchParams();
  const tab = toTab(searchParams.get('tab'));

  const changeTab = (value: Tab) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value === TAB.STORIES) {
          next.delete('tab');
        } else {
          next.set('tab', value);
        }
        return next;
      },
      { replace: true, preventScrollReset: true },
    );
  };

  return (
    <>
      <Header
        text={`${params.username}`}
        actions={[
          <WriteStoryNavigationButton key="write" />,
          <SignOutForm key="sign-out" />,
        ]}
      />
      <main>
        <h1>
          <VisuallyHidden>{`${params.username}의 글`}</VisuallyHidden>
        </h1>
        <UserInfo
          {...user}
          actions={
            me?.id === user.id ? (
              <>
                <Button
                  variant="icon"
                  aria-label="시리즈 관리"
                  to={PATHS.USERS.SERIES(user.username)}
                >
                  <Icon icon="series" />
                </Button>
                <Button
                  variant="icon"
                  aria-label="프로필 수정"
                  to={PATHS.USERS.EDIT(user.username)}
                >
                  <Icon key="settings" icon="settings" />
                </Button>
              </>
            ) : undefined
          }
        />
        <Tabs.Root
          value={tab}
          onValueChange={(value) => changeTab(toTab(value))}
        >
          <Tabs.List>
            {tabs.map(({ label, value, icon }) => (
              <Tabs.Tab key={value} value={value}>
                <Icon icon={icon} size={16} /> {label}
              </Tabs.Tab>
            ))}
            <Tabs.Indicator />
          </Tabs.List>
          <Tabs.Panel value={TAB.STORIES}>
            <div className={styles.list}>
              <InfiniteStoryList userKey={user.id} />
            </div>
          </Tabs.Panel>
          <Tabs.Panel value={TAB.SERIES}>
            <SeriesGrid series={series} />
          </Tabs.Panel>
        </Tabs.Root>
      </main>
    </>
  );
};

export default Page;
