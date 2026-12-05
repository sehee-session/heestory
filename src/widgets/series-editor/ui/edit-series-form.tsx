import { useForm } from '@tanstack/react-form';
import { useRevalidator } from 'react-router';
import {
  SERIES_TOAST_MESSAGE,
  type Series,
  type SeriesFormValues,
  useEditSeries,
} from '~/entities/series';
import { toast } from '~/shared/lib/toast';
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
        toast.success(SERIES_TOAST_MESSAGE.EDIT_SUCCESS);
        await revalidator.revalidate();
        onDone();
      } catch {
        // 에러 토스트는 ReactQueryProvider의 mutation onError가 띄운다
      }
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
