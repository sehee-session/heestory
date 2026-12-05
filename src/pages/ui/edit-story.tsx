import { createPageMeta } from '~/shared/lib';
import { useForm } from '@tanstack/react-form';
import { useIsMutating } from '@tanstack/react-query';
import { data, useLoaderData, useNavigate } from 'react-router';
import {
  STORY_ERROR,
  STORY_TOAST_MESSAGE,
  type StoryFormValues,
  storyResponseAdapter,
  useEditStory,
} from '~/entities/story';
import { UPLOAD_IMAGE_MUTATION_KEY } from '~/features/upload-image';
import { createSeriesRepository } from '~/server/series/repository.server';
import { createStoryRepository } from '~/server/story/repository.server';
import { getOwnedStory } from '~/server/story/service.server';
import { requireAuth } from '~/server/auth/require-auth.server';
import { PATHS } from '~/shared/constants/paths';
import { useToggle } from '~/shared/hooks';
import { createPublicRepository } from '~/server/supabase/repository.server';
import { toast } from '~/shared/lib/toast';
import { Button, Icon, VisuallyHidden } from '~/shared/ui';
import { Header } from '~/widgets/header';
import { StoryEditor } from '~/widgets/story-editor';
import type { Route } from './+types/edit-story';

export const meta = () =>
  createPageMeta({
    title: '글 수정',
    description: '내가 쓴 개발 이야기를 고쳐 보세요.',
  });

export const loader = async ({
  request,
  context,
  params,
}: Route.LoaderArgs) => {
  const user = requireAuth(request, context);

  const { id } = params;

  if (!id) {
    throw data(STORY_ERROR.ID_REQUIRED.message, {
      status: STORY_ERROR.ID_REQUIRED.status,
    });
  }

  const storyRepository = createPublicRepository(
    context,
    createStoryRepository,
  );

  // 글 주인 확인과 시리즈 목록은 서로 필요 없으니 동시에 조회한다
  const [owned, series] = await Promise.all([
    getOwnedStory(storyRepository, { id, userId: user.id }),
    createPublicRepository(context, createSeriesRepository).getSeriesOptions(
      user.id,
    ),
  ]);

  if (!owned.ok) {
    throw data(owned.error.message, { status: owned.error.status });
  }

  return {
    story: storyResponseAdapter(owned.story),
    user,
    series,
  };
};

const Page = () => {
  const { story, user, series } = useLoaderData<typeof loader>();
  const [preview, onTogglePreview] = useToggle();
  const mutation = useEditStory();
  const isUploading =
    useIsMutating({ mutationKey: UPLOAD_IMAGE_MUTATION_KEY }) > 0;
  const defaultValues: StoryFormValues = {
    title: story?.title ?? '',
    content: story?.content ?? '',
    thumbnailUrl: story?.thumbnailUrl ?? null,
    seriesId: story?.seriesId ?? null,
  };

  const navigate = useNavigate();
  const form = useForm({
    defaultValues,
    onSubmit: async ({ value }) => {
      try {
        const result = await mutation.mutateAsync({
          id: story.id,
          title: value.title.trim(),
          content: value.content.trim(),
          ...(value.thumbnailUrl !== defaultValues.thumbnailUrl && {
            thumbnailUrl: value.thumbnailUrl,
          }),
          // 시리즈를 안 바꿨으면 보내지 않는다. 서버의 시리즈 확인 조회를 줄이고,
          // 화면을 열어 둔 사이 지워진 시리즈 id를 다시 보내지 않게 한다
          ...(value.seriesId !== defaultValues.seriesId && {
            seriesId: value.seriesId,
          }),
          userKey: user.id,
        });
        toast.success(STORY_TOAST_MESSAGE.EDIT_SUCCESS);
        navigate(PATHS.STORY.DETAIL(result.storyId));
      } catch {
        // 에러 토스트는 ReactQueryProvider의 mutation onError가 띄운다
      }
    },
  });

  return (
    <>
      <Header
        text={preview ? 'preview' : 'compose'}
        actions={[
          <Button
            key="preview"
            title="미리보기"
            variant="icon"
            aria-label="미리보기"
            onClick={onTogglePreview}
            disabled={isUploading}
          >
            {preview ? <Icon icon="write" /> : <Icon icon="preview" />}
          </Button>,
          <Button
            key="save"
            title="저장"
            variant="icon"
            aria-label="저장"
            onClick={() => form.handleSubmit()}
            disabled={mutation.isPending || isUploading}
          >
            <Icon icon="save" />
          </Button>,
        ]}
      />
      <main>
        {!preview && (
          <h1>
            <VisuallyHidden>글 수정</VisuallyHidden>
          </h1>
        )}
        <StoryEditor
          form={form}
          preview={preview}
          series={series}
          summary={story?.summary}
          createdAt={story?.createdAt}
        />
      </main>
    </>
  );
};

export default Page;
