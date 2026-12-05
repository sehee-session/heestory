import { useForm } from '@tanstack/react-form';
import { useIsMutating } from '@tanstack/react-query';
import { useRevalidator } from 'react-router';
import {
  SERIES_TOAST_MESSAGE,
  SeriesForm,
  type SeriesFormValues,
  useCreateSeries,
} from '~/entities/series';
import {
  ThumbnailPicker,
  UPLOAD_IMAGE_MUTATION_KEY,
} from '~/features/upload-image';
import { toast } from '~/shared/lib/toast';

const defaultValues: SeriesFormValues = { title: '', thumbnailUrl: null };

export const CreateSeriesForm = () => {
  const mutation = useCreateSeries();
  const revalidator = useRevalidator();
  const isUploading =
    useIsMutating({ mutationKey: UPLOAD_IMAGE_MUTATION_KEY }) > 0;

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
    <SeriesForm
      form={form}
      submitLabel="추가"
      disabled={mutation.isPending || isUploading}
      thumbnail={
        <form.Field name="thumbnailUrl">
          {(field) => (
            <ThumbnailPicker
              label="표지"
              value={field.state.value}
              onChange={field.handleChange}
            />
          )}
        </form.Field>
      }
    />
  );
};
