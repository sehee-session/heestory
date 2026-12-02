import { createPageMeta } from '~/shared/lib';
import { useForm } from '@tanstack/react-form';
import { data, useLoaderData, useNavigate } from 'react-router';
import {
  EditUserIntroForm,
  useEditUserIntro,
  USER_ERROR,
  USER_TOAST_MESSAGE,
  userResponseAdapter,
} from '~/entities/user';
import { createUserRepository } from '~/server/user/repository.server';
import { WithdrawalForm } from '~/features/withdrawal';
import { requireAuth } from '~/server/auth/require-auth.server';
import { COMMON_ERROR, PATHS } from '~/shared/constants';
import { createPublicRepository } from '~/server/supabase/repository.server';
import { toast } from '~/shared/lib/toast';
import { Button, Icon } from '~/shared/ui';
import { Header } from '~/widgets/header';
import type { Route } from './+types/edit-user';
import * as styles from './edit-user.css';

export const meta = () =>
  createPageMeta({
    title: '프로필 수정',
    description: '자기소개를 고치거나 계정을 관리하세요.',
  });

export const loader = async ({
  request,
  params,
  context,
}: Route.LoaderArgs) => {
  const authUser = requireAuth(request, context);

  const userRepository = createPublicRepository(context, createUserRepository);

  const { username } = params;

  if (!username) {
    throw data(USER_ERROR.USERNAME_REQUIRED.message, {
      status: USER_ERROR.USERNAME_REQUIRED.status,
    });
  }

  const user = await userRepository.fetchUser(username);
  if (!user) {
    throw data(USER_ERROR.NOT_FOUND.message, {
      status: USER_ERROR.NOT_FOUND.status,
    });
  }

  if (user.id !== authUser.id) {
    throw data(COMMON_ERROR.FORBIDDEN.message, {
      status: COMMON_ERROR.FORBIDDEN.status,
    });
  }

  return { user: userResponseAdapter(user) };
};

const Page = ({ params }: Route.ComponentProps) => {
  const { user } = useLoaderData<typeof loader>();

  const mutation = useEditUserIntro();
  const navigate = useNavigate();
  const form = useForm({
    defaultValues: { intro: user?.intro ?? '' },
    onSubmit: async ({ value }) => {
      try {
        const result = await mutation.mutateAsync({
          id: user.id,
          intro: value.intro,
        });
        toast.success(USER_TOAST_MESSAGE.EDIT_SUCCESS);
        navigate(PATHS.USERS.DETAIL(result.username));
      } catch {
        // 에러 토스트는 ReactQueryProvider의 mutation onError가 띄운다
      }
    },
  });

  return (
    <>
      <Header
        text={`${params.username}/edit`}
        actions={[
          <Button
            key="save"
            title="저장"
            variant="icon"
            aria-label="저장"
            onClick={() => form.handleSubmit()}
            disabled={mutation.isPending}
          >
            <Icon icon="save" />
          </Button>,
        ]}
      />
      <main className={styles.main}>
        <div className={styles.section}>
          <h1>{params.username} 정보 수정</h1>
          <EditUserIntroForm form={form} />
        </div>
        <WithdrawalForm />
      </main>
    </>
  );
};

export default Page;
