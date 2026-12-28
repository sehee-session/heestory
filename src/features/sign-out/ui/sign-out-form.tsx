import { Button } from '@sehee-design/react';
import { Form, useNavigate } from 'react-router';
import { useAuth, useSignOut } from '~/entities/user';
import { Icon } from '~/shared/ui';

export const SignOutForm = () => {
  const { isAuthenticated } = useAuth();
  const mutation = useSignOut();
  const navigate = useNavigate();

  const onSubmit = async (event: React.SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();

    try {
      const result = await mutation.mutateAsync();
      navigate(result.returnUrl);
    } catch {
      return;
    }
  };

  if (!isAuthenticated) return null;

  return (
    <Form onSubmit={onSubmit}>
      <Button
        variant="icon"
        type="submit"
        aria-label="로그아웃"
        disabled={mutation.isPending}
      >
        <Icon icon="signOut" size={16} />
      </Button>
    </Form>
  );
};
