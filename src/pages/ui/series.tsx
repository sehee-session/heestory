import {
  data,
  type ShouldRevalidateFunctionArgs,
  useLoaderData,
  useRouteLoaderData,
  useSearchParams,
} from 'react-router';
import { SERIES_ERROR, seriesDetailResponseAdapter } from '~/entities/series';
import { SignOutForm } from '~/features/sign-out';
import { createSeriesRepository } from '~/server/series/repository.server';
import { createPublicRepository } from '~/server/supabase/repository.server';
import { createPageMeta, isUuid } from '~/shared/lib';
import { Header } from '~/widgets/header';
import {
  SERIES_STORY_ORDER,
  SeriesDetail,
  type SeriesStoryOrder,
} from '~/widgets/series-detail';
import type { Route } from './+types/series';
import { WriteStoryNavigationButton } from './write-story-navigation';

export const meta = ({ loaderData }: Route.MetaArgs) =>
  loaderData
    ? createPageMeta({
        title: loaderData.series.title,
        description: `${loaderData.series.author?.username ?? ''}의 시리즈 · 글 ${loaderData.series.stories.length}개`,
      })
    : [];

export const loader = async ({ params, context }: Route.LoaderArgs) => {
  const { id } = params;

  if (!id) {
    throw data(SERIES_ERROR.ID_REQUIRED.message, {
      status: SERIES_ERROR.ID_REQUIRED.status,
    });
  }

  if (!isUuid(id)) {
    throw data(SERIES_ERROR.NOT_FOUND.message, {
      status: SERIES_ERROR.NOT_FOUND.status,
    });
  }

  const series = await createPublicRepository(
    context,
    createSeriesRepository,
  ).getSeriesDetail(id);

  if (!series) {
    throw data(SERIES_ERROR.NOT_FOUND.message, {
      status: SERIES_ERROR.NOT_FOUND.status,
    });
  }

  return { series: seriesDetailResponseAdapter(series) };
};

const toOrder = (value: string | null): SeriesStoryOrder =>
  value === SERIES_STORY_ORDER.DESC
    ? SERIES_STORY_ORDER.DESC
    : SERIES_STORY_ORDER.ASC;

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
  current.delete('sort');
  next.delete('sort');

  return current.toString() === next.toString()
    ? false
    : defaultShouldRevalidate;
};

const Page = () => {
  const { series } = useLoaderData<typeof loader>();
  const { user: me } = useRouteLoaderData('root');
  const [searchParams, setSearchParams] = useSearchParams();
  const order = toOrder(searchParams.get('sort'));

  const changeOrder = (value: SeriesStoryOrder) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value === SERIES_STORY_ORDER.ASC) {
          next.delete('sort');
        } else {
          next.set('sort', value);
        }
        return next;
      },
      { replace: true, preventScrollReset: true },
    );
  };

  return (
    <>
      <Header
        text="series"
        actions={[
          <WriteStoryNavigationButton key="write" />,
          <SignOutForm key="sign-out" />,
        ]}
      />
      <main>
        <SeriesDetail
          series={series}
          order={order}
          onOrderChange={changeOrder}
          canManage={me?.id === series.userKey}
        />
      </main>
    </>
  );
};

export default Page;
