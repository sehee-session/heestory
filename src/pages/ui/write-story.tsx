import { createPageMeta } from '~/shared/lib';
import { useForm } from '@tanstack/react-form';
import { useIsMutating } from '@tanstack/react-query';
import { useLoaderData, useNavigate } from 'react-router';
import {
  STORY_TOAST_MESSAGE,
  type StoryFormValues,
  useWriteStory,
} from '~/entities/story';
import { UPLOAD_IMAGE_MUTATION_KEY } from '~/features/upload-image';
import { requireAuth } from '~/server/auth/require-auth.server';
import { createSeriesRepository } from '~/server/series/repository.server';
import { createPublicRepository } from '~/server/supabase/repository.server';
import { PATHS } from '~/shared/constants';
import { useToggle } from '~/shared/hooks';
import { toast } from '~/shared/lib/toast';
import { Button, Icon, VisuallyHidden } from '~/shared/ui';
import { Header } from '~/widgets/header';
import { StoryEditor } from '~/widgets/story-editor';
import type { Route } from './+types/write-story';

export const meta = () =>
  createPageMeta({
    title: '글쓰기',
    description: '나의 개발 이야기를 써 보세요.',
  });

export const loader = async ({ request, context }: Route.LoaderArgs) => {
  const user = requireAuth(request, context);
  const series = await createPublicRepository(
    context,
    createSeriesRepository,
  ).getSeriesOptions(user.id);

  return { user, series };
};

const Page = () => {
  const { series } = useLoaderData<typeof loader>();
  const [preview, onTogglePreview] = useToggle();
  const mutation = useWriteStory();
  const isUploading =
    useIsMutating({ mutationKey: UPLOAD_IMAGE_MUTATION_KEY }) > 0;
  const defaultValues: StoryFormValues = {
    title: '',
    content: '',
    thumbnailUrl: null,
    seriesId: null,
  };
  const form = useForm({
    defaultValues,
    onSubmit: async ({ value }) => {
      try {
        const story = await mutation.mutateAsync({
          title: value.title.trim(),
          content: value.content.trim(),
          thumbnailUrl: value.thumbnailUrl,
          seriesId: value.seriesId,
        });
        toast.success(STORY_TOAST_MESSAGE.WRITE_SUCCESS);
        navigate(PATHS.STORY.DETAIL(story.storyId));
      } catch {
        // 에러 토스트는 ReactQueryProvider의 mutation onError가 띄운다
      }
    },
  });
  const navigate = useNavigate();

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
            <VisuallyHidden>글쓰기</VisuallyHidden>
          </h1>
        )}
        <StoryEditor form={form} preview={preview} series={series} />
      </main>
    </>
  );
};

export default Page;
