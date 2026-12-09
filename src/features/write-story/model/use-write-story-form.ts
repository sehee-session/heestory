import { useForm } from '@tanstack/react-form';
import { useNavigate } from 'react-router';
import { STORY_TOAST_MESSAGE, type StoryFormValues } from '~/entities/story';
import { PATHS } from '~/shared/constants';
import { toast } from '~/shared/lib';
import { useWriteStory } from '../api/use-write-story';

const defaultValues: StoryFormValues = {
  title: '',
  content: '',
  thumbnailUrl: null,
  seriesId: null,
};

export const useWriteStoryForm = () => {
  const mutation = useWriteStory();
  const navigate = useNavigate();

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
      } catch {}
    },
  });

  return { form, isPending: mutation.isPending };
};
