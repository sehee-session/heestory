import { Button, Divider, VStack, Feedback } from '@sehee-design/react';
import React from 'react';
import { data, useLoaderData } from 'react-router';
import { SeriesCard, seriesResponseAdapter } from '~/entities/series';
import { USER_ERROR } from '~/entities/user';
import { DeleteSeriesButton } from '~/features/delete-series';
import { ReorderSeriesList } from '~/features/reorder-series';
import { requireAuth } from '~/server/auth/require-auth.server';
import { createSeriesRepository } from '~/server/series/repository.server';
import { createPublicRepository } from '~/server/supabase/repository.server';
import { createUserRepository } from '~/server/user/repository.server';
import { COMMON_ERROR } from '~/shared/constants';
import { createPageMeta } from '~/shared/lib';
import { Header, Icon } from '~/shared/ui';
import { SiteFooter } from '~/widgets/footer';
import { CreateSeriesForm, EditSeriesForm } from '~/widgets/series-editor';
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
  const [opened, setOpened] = React.useState<{
    id: string;
    mode: 'edit' | 'reorder';
  } | null>(null);
  const close = () => setOpened(null);

  return (
    <>
      <Header text={`${params.username}/series`} />
      <VStack as="main" gap="lg" className={styles.main}>
        <h1>시리즈 관리</h1>
        <VStack
          as="section"
          gap="md"
          className={styles.section}
          aria-labelledby="new-series"
        >
          <h2 id="new-series" className={styles.sectionTitle}>
            새 시리즈
          </h2>
          <CreateSeriesForm />
        </VStack>
        {seriesList.length === 0 ? (
          <Feedback
            thumbnail={<Icon icon="empty" size={48} />}
            title="아직 시리즈가 없어요."
          />
        ) : (
          <ul className={styles.list}>
            {seriesList.map((series, index) => (
              <li key={series.id}>
                {index > 0 && <Divider decorative />}
                <SeriesCard
                  title={series.title}
                  thumbnailUrl={series.thumbnailUrl}
                  storyCount={series.stories.length}
                >
                  {opened?.id === series.id && opened.mode === 'edit' ? (
                    <EditSeriesForm series={series} onDone={close} />
                  ) : opened?.id === series.id && opened.mode === 'reorder' ? (
                    <ReorderSeriesList
                      seriesId={series.id}
                      stories={series.stories}
                      onDone={close}
                    />
                  ) : (
                    <>
                      <Button
                        variant="secondary"
                        onClick={() =>
                          setOpened({ id: series.id, mode: 'edit' })
                        }
                      >
                        수정
                      </Button>
                      {series.stories.length > 1 && (
                        <Button
                          variant="secondary"
                          onClick={() =>
                            setOpened({ id: series.id, mode: 'reorder' })
                          }
                        >
                          순서 편집
                        </Button>
                      )}
                      <DeleteSeriesButton id={series.id} title={series.title} />
                    </>
                  )}
                </SeriesCard>
              </li>
            ))}
          </ul>
        )}
      </VStack>
      <SiteFooter />
    </>
  );
};

export default Page;
