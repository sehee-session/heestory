import { useRevalidator } from 'react-router';
import { SERIES_TOAST_MESSAGE } from '~/entities/series';
import { toast } from '~/shared/lib';
import { Button, Confirm } from '~/shared/ui';
import { useDeleteSeries } from '../api/use-delete-series';

type DeleteSeriesButtonProps = {
  id: string;
  title: string;
};

export const DeleteSeriesButton = ({ id, title }: DeleteSeriesButtonProps) => {
  const mutation = useDeleteSeries();
  const revalidator = useRevalidator();

  const handleDelete = async () => {
    await mutation.mutateAsync({ id });
    toast.success(SERIES_TOAST_MESSAGE.DELETE_SUCCESS);
    await revalidator.revalidate();
  };

  return (
    <Confirm
      trigger={<Button variant="secondary">삭제</Button>}
      title="시리즈 삭제"
      description={`'${title}' 시리즈를 삭제할까요? 시리즈를 지워도 글은 남아요.`}
      onConfirm={handleDelete}
      confirmText="시리즈 삭제"
      confirmVariant="warning"
    />
  );
};
