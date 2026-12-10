import { useForm } from '@tanstack/react-form';
import React from 'react';
import { useNavigate } from 'react-router';
import {
  STORY_TOAST_MESSAGE,
  type Story,
  type StoryFormValues,
  useEditStory,
} from '~/entities/story';
import { PATHS } from '~/shared/constants';
import { toast } from '~/shared/lib';

type UseEditStoryFormParams = {
  story: Story;
  userId: string;
};

export const useEditStoryForm = ({ story, userId }: UseEditStoryFormParams) => {
  const mutation = useEditStory();
  const navigate = useNavigate();
  const savedRef = React.useRef(false);

  const defaultValues: StoryFormValues = {
    title: story?.title ?? '',
    content: story?.content ?? '',
    thumbnailUrl: story?.thumbnailUrl ?? null,
    seriesId: story?.seriesId ?? null,
  };

  const form = useForm({
    defaultValues,
    onSubmit: async ({ value }) => {
      try {
        const result = await mutation.mutateAsync({
          id: story.id,
          title: value.title.trim(),
          content: value.content.trim(),
          ...(value.thumbnailUrl !== defaultValues.thumbnailUrl && {
            thumbnailUrl: value.thumbnailUrl,
          }),
          ...(value.seriesId !== defaultValues.seriesId && {
            seriesId: value.seriesId,
          }),
          userKey: userId,
        });
        toast.success(STORY_TOAST_MESSAGE.EDIT_SUCCESS);
        savedRef.current = true;
        navigate(PATHS.STORY.DETAIL(result.storyId));
      } catch {
        return;
      }
    },
  });

  const hasUnsavedChanges = () =>
    !savedRef.current && !form.state.isDefaultValue;

  return { form, isPending: mutation.isPending, hasUnsavedChanges };
};
