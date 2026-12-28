import { Button, VisuallyHidden } from '@sehee-design/react';
import { createPageMeta, isUuid } from '~/shared/lib';
import { useIsMutating } from '@tanstack/react-query';
import { data, useLoaderData } from 'react-router';
import { STORY_ERROR, storyResponseAdapter } from '~/entities/story';
import { useEditStoryForm } from '~/features/edit-story';
import { UPLOAD_IMAGE_MUTATION_KEY } from '~/features/upload-image';
import { createSeriesRepository } from '~/server/series/repository.server';
import { createStoryRepository } from '~/server/story/repository.server';
import { getOwnedStory } from '~/server/story/service.server';
import { requireAuth } from '~/server/auth/require-auth.server';
import { useToggle } from '~/shared/hooks';
import { createPublicRepository } from '~/server/supabase/repository.server';
import { Icon, LeaveConfirm, Header } from '~/shared/ui';
import { SiteFooter } from '~/widgets/footer';
import { StoryDetail } from '~/widgets/story-detail';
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

  if (!isUuid(id)) {
    throw data(STORY_ERROR.NOT_FOUND.message, {
      status: STORY_ERROR.NOT_FOUND.status,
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

  const series = await createPublicRepository(
    context,
    createSeriesRepository,
  ).getSeriesOptions(user.id);

  return {
    story: storyResponseAdapter(owned.story),
    user,
    series,
  };
};

const Page = () => {
  const { story, user, series } = useLoaderData<typeof loader>();
  const [preview, onTogglePreview] = useToggle();
  const { form, isPending, hasUnsavedChanges } = useEditStoryForm({
    story,
    userId: user.id,
  });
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
            summary={story?.summary ?? ''}
            createdAt={story?.createdAt ?? new Date()}
          />
        ) : (
          <>
            <h1>
              <VisuallyHidden>글 수정</VisuallyHidden>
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
