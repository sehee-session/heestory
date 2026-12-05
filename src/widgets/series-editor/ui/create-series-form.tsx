import { useForm } from '@tanstack/react-form';
import { useRevalidator } from 'react-router';
import {
  SERIES_TOAST_MESSAGE,
  type SeriesFormValues,
  useCreateSeries,
} from '~/entities/series';
import { toast } from '~/shared/lib/toast';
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
        toast.success(SERIES_TOAST_MESSAGE.CREATE_SUCCESS);
        formApi.reset();
        await revalidator.revalidate();
      } catch {
        // 에러 토스트는 ReactQueryProvider의 mutation onError가 띄운다
      }
    },
  });

  return (
    <SeriesForm form={form} submitLabel="추가" pending={mutation.isPending} />
  );
};
