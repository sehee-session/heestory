import { useForm } from '@tanstack/react-form';
import { useNavigate } from 'react-router';
import { useEditUserIntro } from '~/entities/user';
import { PATHS } from '~/shared/constants';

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
        navigate(PATHS.USERS.DETAIL(result.username));
      } catch {}
    },
  });

  return { form, isPending: mutation.isPending };
};
