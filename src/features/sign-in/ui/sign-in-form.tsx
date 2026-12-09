import React from 'react';
import { Form, useSearchParams } from 'react-router';
import { Button, Icon } from '~/shared/ui';
import { useSignIn } from '../api/use-sign-in';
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
    } catch {
      // 에러 토스트는 ReactQueryProvider의 mutation onError가 띄운다
    }
  };

  return (
    <Form onSubmit={onSubmit}>
      <Button type="submit">
        GitHub로 계속하기 <Icon icon="next" />
      </Button>
    </Form>
  );
};
