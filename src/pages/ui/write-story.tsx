import { useForm } from '@tanstack/react-form';
import { useIsMutating } from '@tanstack/react-query';
import { useNavigate } from 'react-router';
import {
  STORY_TOAST_MESSAGE,
  StoryDetail,
  StoryForm,
  type StoryFormValues,
  useWriteStory,
} from '~/entities/story';
import {
  ThumbnailPicker,
  UPLOAD_IMAGE_MUTATION_KEY,
} from '~/features/upload-image';
import { requireAuth } from '~/server/auth/require-auth.server';
import { PATHS } from '~/shared/constants';
import { useToggle } from '~/shared/hooks';
import { toast } from '~/shared/lib/toast';
import { Button, Icon, VisuallyHidden } from '~/shared/ui';
import { Header } from '~/widgets/header';
import type { Route } from './+types/write-story';

export const meta = () => [
  { title: `Write Story` },
  { name: 'description', content: `Write your Development Story.` },
];

export const loader = async ({ request, context }: Route.LoaderArgs) => {
  const user = requireAuth(request, context);

  return { user };
};

const Page = () => {
  const [preview, onTogglePreview] = useToggle();
  const mutation = useWriteStory();
  // 이미지 업로드 중에 저장하면 썸네일이 빠지므로 저장을 막는다
  const isUploading =
    useIsMutating({ mutationKey: UPLOAD_IMAGE_MUTATION_KEY }) > 0;
  const defaultValues: StoryFormValues = {
    title: '',
    content: '',
    thumbnailUrl: null,
  };
  const form = useForm({
    defaultValues,
    // 실패 시 에러 토스트는 ReactQueryProvider의 mutation onError가 띄운다
    onSubmit: ({ value }) => {
      mutation.mutate(
        {
          title: value.title.trim(),
          content: value.content.trim(),
          thumbnailUrl: value.thumbnailUrl,
        },
        {
          onSuccess: (story) => {
            toast.success(STORY_TOAST_MESSAGE.WRITE_SUCCESS);
            navigate(PATHS.STORY.DETAIL(story.storyId));
          },
        },
      );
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
            <VisuallyHidden>글쓰기</VisuallyHidden>
          </h1>
        )}
        {preview ? (
          <StoryDetail
            summary=""
            thumbnailUrl={form.state.values.thumbnailUrl}
            title={form.state.values.title}
            createdAt={new Date()}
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
