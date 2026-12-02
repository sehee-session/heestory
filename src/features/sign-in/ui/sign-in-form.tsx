import React from 'react';
import { Form, useSearchParams } from 'react-router';
import { useSignIn } from '~/entities/auth';
import { Button, Icon } from '~/shared/ui';

export const SignInForm = () => {
  const mutation = useSignIn();
  const [searchParams] = useSearchParams();

  // 실패 시 에러 토스트는 ReactQueryProvider의 mutation onError가 띄운다
  const onSubmit = (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    mutation.mutate(
      { returnTo: searchParams.get('returnTo') ?? '' },
      { onSuccess: (result) => window.location.assign(result.returnUrl) },
    );
  };

  return (
    <Form onSubmit={onSubmit}>
      <Button type="submit" aria-label="GitHub로 계속하기">
        깃허브로 계속하기 <Icon icon="next" />
      </Button>
    </Form>
  );
};
