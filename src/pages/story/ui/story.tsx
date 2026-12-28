import { data, useLoaderData, useRouteLoaderData } from 'react-router';
import {
  createStoryMeta,
  STORY_ERROR,
  storyResponseAdapter,
} from '~/entities/story';
import { createStoryRepository } from '~/server/story/repository.server';
import { UserInfo } from '~/entities/user';
import { createPublicRepository } from '~/server/supabase/repository.server';
import { isUuid } from '~/shared/lib';
import { MarkdownToc } from '~/shared/ui';
import { SiteFooter } from '~/widgets/footer';
import { SiteHeader } from '~/widgets/header';
import { StoryDetail } from '~/widgets/story-detail';
import type { Route } from './+types/story';

export const meta = ({ loaderData }: Route.MetaArgs) =>
  loaderData ? createStoryMeta(loaderData) : [];

export const loader = async ({
  request,
  params,
  context,
}: Route.LoaderArgs) => {
  const storyRepository = createPublicRepository(
    context,
    createStoryRepository,
  );

  const { id } = params;

  if (!id) {
    throw data(STORY_ERROR.ID_REQUIRED.message, {
      status: STORY_ERROR.ID_REQUIRED.status,
    });
  }

  if (!isUuid(id)) {
    throw data(STORY_ERROR.NOT_FOUND.message, {
      status: STORY_ERROR.NOT_FOUND.status,
    });
  }

  const story = await storyRepository.getStoryDetail(id);

  if (!story) {
    throw data(STORY_ERROR.NOT_FOUND.message, {
      status: STORY_ERROR.NOT_FOUND.status,
    });
  }

  return {
    story: storyResponseAdapter(story),
    origin: new URL(request.url).origin,
  };
};

const Page = () => {
  const { user } = useRouteLoaderData('root');
  const { story } = useLoaderData<typeof loader>();

  return (
    <>
      <SiteHeader text="stories" />
      <main>
        <StoryDetail {...story} isOwner={user?.id === story.userKey} />
        <MarkdownToc {...story} />
        {story.userProfiles && (
          <UserInfo {...story.userProfiles} linkToProfile />
        )}
      </main>
      <SiteFooter />
    </>
  );
};

export default Page;
