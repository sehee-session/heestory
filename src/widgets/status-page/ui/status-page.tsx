import { Link } from 'react-router';
import { buttonClassName, HStack } from '@sehee-design/react';
import { Header } from '~/shared/ui';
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
  <div className={styles.root}>
    <Header text={code} />

    <main className={styles.content}>
      <section className={styles.message}>
        <span className={styles.code}>{code}</span>
        <h1 className={styles.heading}>{title}</h1>
        <p className={styles.description}>{description}</p>

        <HStack justify="center" wrap>
          <Link to="/" className={buttonClassName()}>
            홈으로
          </Link>
          {actions}
        </HStack>
      </section>
    </main>

    <footer className={styles.footer}>
      <span>{code.replaceAll(' ', '_').toUpperCase()}</span>
      <span>KEEP BUILDING. KEEP SHARING.</span>
    </footer>
  </div>
);
