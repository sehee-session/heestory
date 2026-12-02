import { useForm } from '@tanstack/react-form';
import { data, useLoaderData, useNavigate } from 'react-router';
import {
  STORY_ERROR,
  STORY_TOAST_MESSAGE,
  StoryDetail,
  StoryForm,
  storyResponseAdapter,
  useEditStory,
} from '~/entities/story';
import { createStoryRepository } from '~/server/story/repository.server';
import { requireAuth } from '~/server/auth/require-auth.server';
import { COMMON_ERROR } from '~/shared/constants';
import { PATHS } from '~/shared/constants/paths';
import { useToggle } from '~/shared/hooks';
import { cloudflareContext } from '~/server/cloudflare/context.server';
import { toast } from '~/shared/lib/toast';
import { Button, Icon } from '~/shared/ui';
import { Header } from '~/widgets/header';
import type { Route } from './+types/edit-story';

export const meta = () => [
  { title: `Edit Story` },
  { name: 'description', content: `Edit your Development Story.` },
];

export const loader = async ({
  request,
  context,
  params,
}: Route.LoaderArgs) => {
  const user = requireAuth(request, context);

  const { env } = context.get(cloudflareContext);

  const { id } = params;

  if (!id) {
    throw data(STORY_ERROR.ID_REQUIRED.message, {
      status: STORY_ERROR.ID_REQUIRED.status,
    });
  }

  const storyRepository = createStoryRepository({
    url: env.SUPABASE_URL,
    apiKey: env.SUPABASE_PUBLISHABLE_KEY,
  });

  const story = await storyRepository.getStoryById(id);

  if (!story) {
    throw data(STORY_ERROR.NOT_FOUND.message, {
      status: STORY_ERROR.NOT_FOUND.status,
    });
  }

  if (story.user_key !== user.id) {
    throw data(COMMON_ERROR.FORBIDDEN.message, {
      status: COMMON_ERROR.FORBIDDEN.status,
    });
  }

  return {
    story: storyResponseAdapter(story),
    user,
  };
};

const Page = () => {
  const { story, user } = useLoaderData<typeof loader>();
  const [preview, onTogglePreview] = useToggle();
  const mutation = useEditStory();

  const navigate = useNavigate();
  const form = useForm({
    defaultValues: { title: story?.title ?? '', content: story?.content ?? '' },
    // 실패 시 에러 토스트는 ReactQueryProvider의 mutation onError가 띄운다
    onSubmit: ({ value }) => {
      mutation.mutate(
        {
          id: story.id,
          title: value.title.trim(),
          content: value.content.trim(),
          userKey: user.id,
        },
        {
          onSuccess: (result) => {
            toast.success(STORY_TOAST_MESSAGE.EDIT_SUCCESS);
            navigate(PATHS.STORY.DETAIL(result.storyId));
          },
        },
      );
    },
  });

  return (
    <>
      <Header
        text={preview ? 'preview' : 'compose'}
        actions={[
          <Button
            key="preview"
            title="preview"
            variant="icon"
            aria-label="미리보기"
            onClick={onTogglePreview}
          >
            {preview ? <Icon icon="write" /> : <Icon icon="preview" />}
          </Button>,
          <Button
            key="save"
            title="save"
            variant="icon"
            aria-label="저장"
            onClick={() => form.handleSubmit()}
            disabled={mutation.isPending}
          >
            <Icon icon="save" />
          </Button>,
        ]}
      />
      {preview ? (
        <StoryDetail
          summary={story?.summary ?? ''}
          thumbnailUrl={story?.thumbnailUrl ?? ''}
          title={form.state.values.title}
          createdAt={story?.createdAt ?? new Date()}
          content={form.state.values.content}
        />
      ) : (
        <StoryForm form={form} />
      )}
    </>
  );
};

export default Page;
