import { data, useLoaderData, useRouteLoaderData } from 'react-router';
import {
  createStoryMeta,
  STORY_ERROR,
  StoryDetail,
  storyResponseAdapter,
} from '~/entities/story';
import { createStoryRepository } from '~/server/story/repository.server';
import { UserInfo } from '~/entities/user';
import { SignOutForm } from '~/features/sign-out';
import { DeleteStoryButton } from '~/features/delete-story';
import { createPublicRepository } from '~/server/supabase/repository.server';
import { isUuid } from '~/shared/lib';
import { MarkdownToc } from '~/shared/ui';
import { Header } from '~/widgets/header';
import type { Route } from './+types/story';
import { EditStoryNavigationButton } from './edit-story-navigation';
import { WriteStoryNavigationButton } from './write-story-navigation';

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
      <Header
        text="stories"
        actions={[
          <WriteStoryNavigationButton key="write" />,
          <SignOutForm key="sign-out" />,
        ]}
      />
      <main>
        <StoryDetail
          {...story}
          actions={
            user?.id === story.userKey ? (
              <>
                <EditStoryNavigationButton id={story.id} key="edit" />
                <DeleteStoryButton id={story.id} key="delete" />
              </>
            ) : undefined
          }
        />
        <MarkdownToc {...story} />
        {story.userProfiles && (
          <UserInfo {...story.userProfiles} linkToProfile />
        )}
      </main>
    </>
  );
};

export default Page;
