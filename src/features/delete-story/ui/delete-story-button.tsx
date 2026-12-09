import { useNavigate } from 'react-router';
import { STORY_TOAST_MESSAGE } from '~/entities/story';
import { PATHS } from '~/shared/constants';
import { toast } from '~/shared/lib';
import { Button, Confirm, Icon } from '~/shared/ui';
import { useDeleteStory } from '../api/use-delete-story';

export const DeleteStoryButton = ({ id }: { id: string }) => {
  const mutation = useDeleteStory();

  const navigate = useNavigate();

  const handleDelete = async () => {
    await mutation.mutateAsync({ id });
    toast.success(STORY_TOAST_MESSAGE.DELETE_SUCCESS);
    navigate(PATHS.HOME);
  };

  return (
    <Confirm
      trigger={
        <Button variant="icon" aria-label="글 삭제하기">
          <Icon icon="delete" />
        </Button>
      }
      title="글 삭제"
      description="정말로 이 글을 삭제하시겠습니까?"
      onConfirm={handleDelete}
      confirmText="글 삭제"
      confirmVariant="warning"
    />
  );
};
