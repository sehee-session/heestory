import { useForm } from '@tanstack/react-form';
import React from 'react';
import { useNavigate } from 'react-router';
import { type StoryFormValues, useWriteStory } from '~/entities/story';
import { PATHS } from '~/shared/constants';

const defaultValues: StoryFormValues = {
  title: '',
  content: '',
  thumbnailUrl: null,
  seriesId: null,
};

export const useWriteStoryForm = () => {
  const mutation = useWriteStory();
  const navigate = useNavigate();
  const savedRef = React.useRef(false);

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
        savedRef.current = true;
        navigate(PATHS.STORY.DETAIL(story.storyId));
      } catch {}
    },
  });

  const hasUnsavedChanges = () =>
    !savedRef.current && !form.state.isDefaultValue;

  return { form, isPending: mutation.isPending, hasUnsavedChanges };
};
