import { useForm } from '@tanstack/react-form';
import { useIsMutating } from '@tanstack/react-query';
import { useRevalidator } from 'react-router';
import {
  SERIES_TOAST_MESSAGE,
  type Series,
  SeriesForm,
  type SeriesFormValues,
  useEditSeries,
} from '~/entities/series';
import {
  ThumbnailPicker,
  UPLOAD_IMAGE_MUTATION_KEY,
} from '~/features/upload-image';
import { toast } from '~/shared/lib/toast';

type EditSeriesFormProps = {
  series: Pick<Series, 'id' | 'title' | 'thumbnailUrl'>;
  onDone: () => void;
};

export const EditSeriesForm = ({ series, onDone }: EditSeriesFormProps) => {
  const mutation = useEditSeries();
  const revalidator = useRevalidator();
  const isUploading =
    useIsMutating({ mutationKey: UPLOAD_IMAGE_MUTATION_KEY }) > 0;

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
      disabled={mutation.isPending || isUploading}
      onCancel={onDone}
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
