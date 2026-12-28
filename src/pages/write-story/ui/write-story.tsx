import { Button, VisuallyHidden } from '@sehee-design/react';
import { createPageMeta } from '~/shared/lib';
import { useIsMutating } from '@tanstack/react-query';
import { useLoaderData } from 'react-router';
import { UPLOAD_IMAGE_MUTATION_KEY } from '~/features/upload-image';
import { useWriteStoryForm } from '~/features/write-story';
import { requireAuth } from '~/server/auth/require-auth.server';
import { createSeriesRepository } from '~/server/series/repository.server';
import { createPublicRepository } from '~/server/supabase/repository.server';
import { useToggle } from '~/shared/hooks';
import { Icon, LeaveConfirm, Header } from '~/shared/ui';
import { SiteFooter } from '~/widgets/footer';
import { StoryDetail } from '~/widgets/story-detail';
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
  const { form, isPending, hasUnsavedChanges } = useWriteStoryForm();
  const isUploading =
    useIsMutating({ mutationKey: UPLOAD_IMAGE_MUTATION_KEY }) > 0;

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
            disabled={isPending || isUploading}
          >
            <Icon icon="save" />
          </Button>,
        ]}
      />
      <main>
        {preview ? (
          <StoryDetail
            {...form.state.values}
            summary=""
            createdAt={new Date()}
          />
        ) : (
          <>
            <h1>
              <VisuallyHidden>글쓰기</VisuallyHidden>
            </h1>
            <StoryEditor form={form} series={series} />
          </>
        )}
      </main>
      <LeaveConfirm when={hasUnsavedChanges} />
      <SiteFooter />
    </>
  );
};

export default Page;
