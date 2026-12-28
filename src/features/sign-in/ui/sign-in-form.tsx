import { Button } from '@sehee-design/react';
import React from 'react';
import { Form, useSearchParams } from 'react-router';
import { useSignIn } from '~/entities/user';
import { Icon } from '~/shared/ui';
import { navigateToUrl } from '../lib/navigate-to-url';

export const SignInForm = () => {
  const mutation = useSignIn();
  const [searchParams] = useSearchParams();

  const onSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      const result = await mutation.mutateAsync({
        returnTo: searchParams.get('returnTo') ?? '',
      });
      navigateToUrl(result.returnUrl);
    } catch {}
  };

  return (
    <Form onSubmit={onSubmit}>
      <Button type="submit" disabled={mutation.isPending}>
        GitHub로 계속하기 <Icon icon="next" />
      </Button>
    </Form>
  );
};
