import { data, useLoaderData } from 'react-router';
import { SeriesCard, seriesResponseAdapter } from '~/entities/series';
import { USER_ERROR } from '~/entities/user';
import { requireAuth } from '~/server/auth/require-auth.server';
import { createSeriesRepository } from '~/server/series/repository.server';
import { createPublicRepository } from '~/server/supabase/repository.server';
import { createUserRepository } from '~/server/user/repository.server';
import { COMMON_ERROR } from '~/shared/constants';
import { createPageMeta } from '~/shared/lib';
import { Header } from '~/widgets/header';
import type { Route } from './+types/manage-series';
import * as styles from './manage-series.css';

export const meta = () =>
  createPageMeta({
    title: '시리즈 관리',
    description: '시리즈를 만들고 글 순서를 정리하세요.',
  });

export const loader = async ({
  request,
  params,
  context,
}: Route.LoaderArgs) => {
  const authUser = requireAuth(request, context);

  const { username } = params;

  if (!username) {
    throw data(USER_ERROR.USERNAME_REQUIRED.message, {
      status: USER_ERROR.USERNAME_REQUIRED.status,
    });
  }

  const userRepository = createPublicRepository(context, createUserRepository);
  const user = await userRepository.fetchUser(username);

  if (!user) {
    throw data(USER_ERROR.NOT_FOUND.message, {
      status: USER_ERROR.NOT_FOUND.status,
    });
  }

  if (user.id !== authUser.id) {
    throw data(COMMON_ERROR.FORBIDDEN.message, {
      status: COMMON_ERROR.FORBIDDEN.status,
    });
  }

  const seriesRepository = createPublicRepository(
    context,
    createSeriesRepository,
  );
  const seriesList = await seriesRepository.getSeriesList(user.id);

  return { seriesList: seriesList.map(seriesResponseAdapter) };
};

const Page = ({ params }: Route.ComponentProps) => {
  const { seriesList } = useLoaderData<typeof loader>();

  return (
    <>
      <Header text={`${params.username}/series`} />
      <main className={styles.main}>
        <h1>시리즈 관리</h1>
        {seriesList.length === 0 ? (
          <p className={styles.empty}>아직 시리즈가 없어요.</p>
        ) : (
          <ul className={styles.list}>
            {seriesList.map((series) => (
              <li key={series.id}>
                <SeriesCard
                  title={series.title}
                  thumbnailUrl={series.thumbnailUrl}
                  storyCount={series.stories.length}
                />
              </li>
            ))}
          </ul>
        )}
      </main>
    </>
  );
};

export default Page;
