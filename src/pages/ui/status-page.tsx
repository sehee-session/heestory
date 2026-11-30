import { Button } from '~/shared/ui';
import { Header } from '~/widgets/header';
import * as styles from './status-page.css';

type ErrorPageProps = {
  code: string;
  title: string;
  description: string;
  actions?: React.ReactNode;
};

export const StatusUI = ({
  code,
  title,
  description,
  actions,
}: ErrorPageProps) => (
  <main className={styles.root}>
    <Header text={code} />

    <div className={styles.content}>
      <section className={styles.message}>
        <span className={styles.code}>{code}</span>
        <h1 className={styles.heading}>{title}</h1>
        <p className={styles.description}>{description}</p>

        <div className={styles.actions}>
          <Button to="/">홈으로</Button>
          {actions}
        </div>
      </section>
    </div>

    <footer className={styles.footer}>
      <span>{code.replaceAll(' ', '_').toUpperCase()}</span>
      <span>KEEP BUILDING. KEEP SHARING.</span>
    </footer>
  </main>
);
