import { useNavigate } from 'react-router';
import { STORY_TOAST_MESSAGE, useDeleteStory } from '~/entities/story';
import { PATHS } from '~/shared/constants';
import { toast } from '~/shared/lib/toast';
import { Button, Icon } from '~/shared/ui';

export const DeleteStoryButton = ({ id }: { id: string }) => {
  const mutation = useDeleteStory();

  const navigate = useNavigate();

  const handleDelete = async () => {
    await mutation.mutateAsync({ id });
    toast.success(STORY_TOAST_MESSAGE.DELETE_SUCCESS);
    navigate(PATHS.HOME);
  };

  return (
    <Button variant="icon" onClick={handleDelete}>
      <Icon icon="delete" />
    </Button>
  );
};
