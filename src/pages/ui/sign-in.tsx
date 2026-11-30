import { SignInForm } from '~/features/auth';
import { requireGuest } from '~/shared/auth';
import { PATHS } from '~/shared/constants';
import { Button } from '~/shared/ui';
import { Header } from '~/widgets/header';
import type { Route } from './+types/sign-in';
import * as styles from './sign-in.css';

export const loader = async ({ request, context }: Route.LoaderArgs) => {
  requireGuest(request, context);
};

const Page = () => (
  <main className={styles.root}>
    <Header text="auth" />
    <div className={styles.content}>
      <section className={styles.message}>
        <span className={styles.code}>401 UNAUTHORIZED</span>
        <h1 className={styles.heading}>로그인이 필요합니다.</h1>
        <p className={styles.description}>
          이 페이지에 접근하려면 로그인이 필요합니다. GitHub 계정으로 로그인하여
          계속 이용해 주세요.
        </p>
        <div className={styles.actions}>
          <SignInForm />
          <Button to={PATHS.HOME} variant="secondary">
            홈으로
          </Button>
        </div>
      </section>
    </div>
    <footer className={styles.footer}>
      <span>401_UNAUTHORIZED</span>
      <span>IDENTITY REQUIRED. ACCESS PENDING.</span>
    </footer>
  </main>
);

export default Page;
