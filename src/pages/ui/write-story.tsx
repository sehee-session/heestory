import { useForm } from '@tanstack/react-form';
import { useNavigate } from 'react-router';
import {
  STORY_TOAST_MESSAGE,
  StoryDetail,
  StoryForm,
  useWriteStory,
} from '~/entities/story';
import { requireAuth } from '~/server/auth/require-auth.server';
import { PATHS } from '~/shared/constants';
import { useToggle } from '~/shared/hooks';
import { toast } from '~/shared/lib/toast';
import { Button, Icon } from '~/shared/ui';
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
  const form = useForm({
    defaultValues: { title: '', content: '' },
    // 실패 시 에러 토스트는 ReactQueryProvider의 mutation onError가 띄운다
    onSubmit: ({ value }) => {
      mutation.mutate(
        { title: value.title.trim(), content: value.content.trim() },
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
          summary=""
          thumbnailUrl=""
          title={form.state.values.title}
          createdAt={new Date()}
          content={form.state.values.content}
        />
      ) : (
        <StoryForm form={form} />
      )}
    </>
  );
};

export default Page;
