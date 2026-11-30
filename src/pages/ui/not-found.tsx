import { data } from 'react-router';
import { Button } from '~/shared/ui';
import { Header } from '~/widgets/header';
import * as styles from './not-found.css';

export const loader = () => data(null, { status: 404 });

const Page = () => (
  <main className={styles.root}>
    <Header text="404" />
    <div className={styles.content}>
      <section className={styles.message}>
        <span className={styles.code}>404 NOT FOUND</span>
        <h1 className={styles.heading}>존재하지 않는 페이지입니다.</h1>
        <p className={styles.description}>
          페이지가 사라졌거나, 이동되었거나, 처음부터 존재하지 않았을 수
          있습니다. 다시 원하는 곳으로 이동해 보세요.
        </p>
        <div className={styles.actions}>
          <Button to="/">홈으로</Button>
        </div>
      </section>
    </div>
    <footer className={styles.footer}>
      <span>404_PAGE_NOT_FOUND</span>
      <span>KEEP BUILDING. KEEP SHARING.</span>
    </footer>
  </main>
);

export default Page;
