import { data, useLoaderData, useRouteLoaderData } from 'react-router';
import { USER_ERROR, UserInfo, userResponseAdapter } from '~/entities/user';
import { createUserRepository } from '~/server/user/repository.server';
import { SignOutForm } from '~/features/sign-out';
import { PATHS } from '~/shared/constants/paths';
import { createPublicRepository } from '~/server/supabase/repository.server';
import { Button, VisuallyHidden } from '~/shared/ui';
import { Icon } from '~/shared/ui/icon';
import { Header } from '~/widgets/header';
import { InfiniteStoryList } from '~/widgets/story-list';
import type { Route } from './+types/user';
import * as styles from './user.css';
import { WriteStoryNavigationButton } from './write-story-navigation';

export const meta = ({ params }: Route.MetaArgs) => [
  { title: `${params.username}'s history` },
  {
    name: 'description',
    content: `Explore ${params.username}'s developer stories and experiences.`,
  },
];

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

  return { user: userResponseAdapter(user) };
};

const Page = ({ params }: Route.ComponentProps) => {
  const { user } = useLoaderData();
  const { user: me } = useRouteLoaderData('root');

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
              <Button
                variant="icon"
                aria-label="settings"
                to={PATHS.USERS.EDIT(user.username)}
              >
                <Icon key="settings" icon="settings" />
              </Button>
            ) : undefined
          }
        />
        <div className={styles.list}>
          <InfiniteStoryList userKey={user.id} />
        </div>
      </main>
    </>
  );
};

export default Page;
