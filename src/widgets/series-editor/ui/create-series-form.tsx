import { useForm } from '@tanstack/react-form';
import { useRevalidator } from 'react-router';
import { type SeriesFormValues, useCreateSeries } from '~/entities/series';
import { SeriesForm } from './series-form';

const defaultValues: SeriesFormValues = { title: '', thumbnailUrl: null };

export const CreateSeriesForm = () => {
  const mutation = useCreateSeries();
  const revalidator = useRevalidator();

  const form = useForm({
    defaultValues,
    onSubmit: async ({ value, formApi }) => {
      try {
        await mutation.mutateAsync({
          title: value.title.trim(),
          thumbnailUrl: value.thumbnailUrl,
        });
        formApi.reset();
        await revalidator.revalidate();
      } catch {}
    },
  });

  return (
    <SeriesForm form={form} submitLabel="추가" pending={mutation.isPending} />
  );
};
