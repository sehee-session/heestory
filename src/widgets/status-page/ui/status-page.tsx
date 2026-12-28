import { Link } from 'react-router';
import {
  buttonClassName,
  HStack,
  VStack,
  Typography,
  Badge,
} from '@sehee-design/react';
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
  <VStack gap="xs" className={styles.root}>
    <Header text={code} />

    <VStack as="main" gap="md" className={styles.content}>
      <VStack as="section" gap="md" className={styles.message}>
        <Badge variant="danger" className={styles.code}>
          {code}
        </Badge>
        <h1 className={styles.heading}>{title}</h1>
        <Typography color="dim" className={styles.description}>
          {description}
        </Typography>

        <HStack justify="center" wrap>
          <Link to="/" className={buttonClassName()}>
            홈으로
          </Link>
          {actions}
        </HStack>
      </VStack>
    </VStack>

    <HStack
      as="footer"
      gap="sm"
      align="stretch"
      justify="between"
      className={styles.footer}
    >
      <span>{code.replaceAll(' ', '_').toUpperCase()}</span>
      <span>KEEP BUILDING. KEEP SHARING.</span>
    </HStack>
  </VStack>
);
