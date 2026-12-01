import React from 'react';
import { Form, useSearchParams } from 'react-router';
import { useSignIn } from '~/entities/auth';
import { Button, Icon } from '~/shared/ui';

export const SignInForm = () => {
  const mutation = useSignIn();
  const [searchParams] = useSearchParams();

  const onSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    const result = await mutation.mutateAsync({
      returnTo: searchParams.get('returnTo') ?? '',
    });

    window.location.assign(result.returnUrl);
  };

  return (
    <Form onSubmit={onSubmit}>
      <Button type="submit" aria-label="GitHub로 계속하기">
        깃허브로 계속하기 <Icon icon="next" />
      </Button>
    </Form>
  );
};
