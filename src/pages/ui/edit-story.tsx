import { useForm } from '@tanstack/react-form';
import { useIsMutating } from '@tanstack/react-query';
import { data, useLoaderData, useNavigate } from 'react-router';
import {
  STORY_ERROR,
  STORY_TOAST_MESSAGE,
  StoryDetail,
  StoryForm,
  type StoryFormValues,
  storyResponseAdapter,
  useEditStory,
} from '~/entities/story';
import {
  ThumbnailPicker,
  UPLOAD_IMAGE_MUTATION_KEY,
} from '~/features/upload-image';
import { createStoryRepository } from '~/server/story/repository.server';
import { getOwnedStory } from '~/server/story/service.server';
import { requireAuth } from '~/server/auth/require-auth.server';
import { PATHS } from '~/shared/constants/paths';
import { useToggle } from '~/shared/hooks';
import { createPublicRepository } from '~/server/supabase/repository.server';
import { toast } from '~/shared/lib/toast';
import { Button, Icon, VisuallyHidden } from '~/shared/ui';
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

  const owned = await getOwnedStory(storyRepository, { id, userId: user.id });

  if (!owned.ok) {
    throw data(owned.error.message, { status: owned.error.status });
  }

  return {
    story: storyResponseAdapter(owned.story),
    user,
  };
};

const Page = () => {
  const { story, user } = useLoaderData<typeof loader>();
  const [preview, onTogglePreview] = useToggle();
  const mutation = useEditStory();
  // 이미지 업로드 중에 저장하면 썸네일이 빠지므로 저장을 막는다
  const isUploading =
    useIsMutating({ mutationKey: UPLOAD_IMAGE_MUTATION_KEY }) > 0;
  const defaultValues: StoryFormValues = {
    title: story?.title ?? '',
    content: story?.content ?? '',
    thumbnailUrl: story?.thumbnailUrl ?? null,
  };

  const navigate = useNavigate();
  const form = useForm({
    defaultValues,
    // 실패 시 에러 토스트는 ReactQueryProvider의 mutation onError가 띄운다
    onSubmit: ({ value }) => {
      mutation.mutate(
        {
          id: story.id,
          title: value.title.trim(),
          content: value.content.trim(),
          // 썸네일을 바꾸거나 지웠을 때만 보낸다(지웠으면 null). 그대로면 보내지 않아서 서버가 기존 값을 유지한다.
          // 업로드 기능 이전의 외부 주소 썸네일은 주소 검사를 통과하지 못해서, 그대로 보내면 글을 수정할 수 없다.
          ...(value.thumbnailUrl !== defaultValues.thumbnailUrl && {
            thumbnailUrl: value.thumbnailUrl,
          }),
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
            // 미리보기로 바꾸면 업로드 UI가 사라져 끝난 업로드가 폼에 반영되지 않으므로 업로드 중에는 막는다
            disabled={isUploading}
          >
            {preview ? <Icon icon="write" /> : <Icon icon="preview" />}
          </Button>,
          <Button
            key="save"
            title="save"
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
        {/* 미리보기는 StoryDetail이 글 제목을 h1로 그린다 */}
        {!preview && (
          <h1>
            <VisuallyHidden>글 수정</VisuallyHidden>
          </h1>
        )}
        {preview ? (
          <StoryDetail
            summary={story?.summary ?? ''}
            thumbnailUrl={form.state.values.thumbnailUrl}
            title={form.state.values.title}
            createdAt={story?.createdAt ?? new Date()}
            content={form.state.values.content}
          />
        ) : (
          <StoryForm
            form={form}
            thumbnail={
              <form.Field name="thumbnailUrl">
                {(field) => (
                  <ThumbnailPicker
                    value={field.state.value}
                    onChange={field.handleChange}
                  />
                )}
              </form.Field>
            }
          />
        )}
      </main>
    </>
  );
};

export default Page;
