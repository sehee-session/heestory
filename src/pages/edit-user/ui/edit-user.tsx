import { Button, Typography, VStack } from '@sehee-design/react';
import { createPageMeta } from '~/shared/lib';
import { data, useLoaderData } from 'react-router';
import { USER_ERROR, userResponseAdapter } from '~/entities/user';
import {
  EditUserIntroForm,
  useEditUserIntroForm,
} from '~/features/edit-user-intro';
import { createUserRepository } from '~/server/user/repository.server';
import { WithdrawalForm } from '~/features/withdrawal';
import { requireAuth } from '~/server/auth/require-auth.server';
import { COMMON_ERROR } from '~/shared/constants';
import { createPublicRepository } from '~/server/supabase/repository.server';
import { Icon, Header } from '~/shared/ui';
import { SiteFooter } from '~/widgets/footer';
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

  const { form, isPending } = useEditUserIntroForm({
    id: user.id,
    intro: user?.intro ?? '',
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
            disabled={isPending}
          >
            <Icon icon="save" />
          </Button>,
        ]}
      />
      <VStack as="main" gap="2xl" align="end" className={styles.main}>
        <VStack gap="md" className={styles.section}>
          <Typography variant="h1">{params.username} 정보 수정</Typography>
          <EditUserIntroForm form={form} />
        </VStack>
        <WithdrawalForm />
      </VStack>
      <SiteFooter />
    </>
  );
};

export default Page;
