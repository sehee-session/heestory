import { Footer } from '@sehee-design/react';
import { SITE_NAME } from '~/shared/constants';
import * as styles from './site-footer.css';

const GITHUB_URL = 'https://github.com/sehee-session/heestory';

export const SiteFooter = () => (
  <Footer.Root className={styles.footer}>
    <Footer.Brand>
      <strong>{SITE_NAME}</strong>
      <span>개발자들의 이야기와 경험을 둘러보세요.</span>
    </Footer.Brand>
    <Footer.Bottom>
      <span>
        © {new Date().getFullYear()} {SITE_NAME}
      </span>
      <Footer.Link href={GITHUB_URL}>GitHub</Footer.Link>
    </Footer.Bottom>
  </Footer.Root>
);
