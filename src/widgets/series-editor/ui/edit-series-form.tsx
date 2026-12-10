import { useForm } from '@tanstack/react-form';
import { useRevalidator } from 'react-router';
import {
  type Series,
  type SeriesFormValues,
  useEditSeries,
} from '~/entities/series';
import { SeriesForm } from './series-form';

type EditSeriesFormProps = {
  series: Pick<Series, 'id' | 'title' | 'thumbnailUrl'>;
  onDone: () => void;
};

export const EditSeriesForm = ({ series, onDone }: EditSeriesFormProps) => {
  const mutation = useEditSeries();
  const revalidator = useRevalidator();

  const defaultValues: SeriesFormValues = {
    title: series.title,
    thumbnailUrl: series.thumbnailUrl,
  };

  const form = useForm({
    defaultValues,
    onSubmit: async ({ value }) => {
      try {
        await mutation.mutateAsync({
          id: series.id,
          title: value.title.trim(),
          thumbnailUrl: value.thumbnailUrl,
        });
        await revalidator.revalidate();
        onDone();
      } catch {}
    },
  });

  return (
    <SeriesForm
      form={form}
      submitLabel="저장"
      pending={mutation.isPending}
      onCancel={onDone}
    />
  );
};
