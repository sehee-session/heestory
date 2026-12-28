import { Button, Confirm } from '@sehee-design/react';
import { useNavigate } from 'react-router';
import { useDeleteStory } from '~/entities/story';
import { PATHS } from '~/shared/constants';
import { Icon } from '~/shared/ui';

export const DeleteStoryButton = ({ id }: { id: string }) => {
  const mutation = useDeleteStory();

  const navigate = useNavigate();

  const handleDelete = async () => {
    await mutation.mutateAsync({ id });
    navigate(PATHS.HOME);
  };

  return (
    <Confirm
      trigger={
        <Button variant="icon" aria-label="글 삭제하기">
          <Icon icon="delete" size={16} />
        </Button>
      }
      title="글 삭제"
      description="정말로 이 글을 삭제하시겠습니까?"
      onConfirm={handleDelete}
      confirmText="글 삭제"
      confirmVariant="danger"
    />
  );
};
