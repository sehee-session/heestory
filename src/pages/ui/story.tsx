import { data, useLoaderData, useRouteLoaderData } from 'react-router';
import {
  STORY_ERROR,
  StoryDetail,
  storyResponseAdapter,
} from '~/entities/story';
import { createStoryRepository } from '~/server/story/repository.server';
import { UserInfo } from '~/entities/user';
import { SignOutForm } from '~/features/sign-out';
import { DeleteStoryButton } from '~/features/delete-story';
import { cloudflareContext } from '~/server/cloudflare/context.server';
import { MarkdownToc } from '~/shared/ui';
import { Header } from '~/widgets/header';
import type { Route } from './+types/story';
import { EditStoryNavigationButton } from './edit-story-navigation';
import { WriteStoryNavigationButton } from './write-story-navigation';

export const meta = () => [
  { title: '' },
  {
    name: 'description',
    content: 'Explore developer stories and experiences.',
  },
];

export const loader = async ({ params, context }: Route.LoaderArgs) => {
  const { env } = context.get(cloudflareContext);

  const storyRepository = createStoryRepository({
    url: env.SUPABASE_URL,
    apiKey: env.SUPABASE_PUBLISHABLE_KEY,
  });

  const { id } = params;

  if (!id) {
    throw data(STORY_ERROR.ID_REQUIRED.message, {
      status: STORY_ERROR.ID_REQUIRED.status,
    });
  }

  const story = await storyRepository.getStoryById(id);

  if (!story) {
    throw data(STORY_ERROR.NOT_FOUND.message, {
      status: STORY_ERROR.NOT_FOUND.status,
    });
  }

  return { story: storyResponseAdapter(story) };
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
      {story.userProfiles && <UserInfo {...story.userProfiles} />}
    </>
  );
};

export default Page;
