import { Form, useNavigate } from 'react-router';
import { useAuth } from '~/entities/user';
import { Button, Icon } from '~/shared/ui';
import { useSignOut } from '../api/use-sign-out';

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
      // 에러 토스트는 ReactQueryProvider의 mutation onError가 띄운다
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
        <Icon icon="signOut" />
      </Button>
    </Form>
  );
};
