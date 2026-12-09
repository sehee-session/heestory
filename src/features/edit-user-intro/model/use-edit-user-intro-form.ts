import { useForm } from '@tanstack/react-form';
import { useNavigate } from 'react-router';
import { USER_TOAST_MESSAGE } from '~/entities/user';
import { PATHS } from '~/shared/constants';
import { toast } from '~/shared/lib';
import { useEditUserIntro } from '../api/use-edit-user-intro';

type UseEditUserIntroFormParams = {
  id: string;
  intro: string;
};

export const useEditUserIntroForm = ({
  id,
  intro,
}: UseEditUserIntroFormParams) => {
  const mutation = useEditUserIntro();
  const navigate = useNavigate();

  const form = useForm({
    defaultValues: { intro },
    onSubmit: async ({ value }) => {
      try {
        const result = await mutation.mutateAsync({
          id,
          intro: value.intro,
        });
        toast.success(USER_TOAST_MESSAGE.EDIT_SUCCESS);
        navigate(PATHS.USERS.DETAIL(result.username));
      } catch {}
    },
  });

  return { form, isPending: mutation.isPending };
};
