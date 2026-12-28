import { HStack, VStack } from '@sehee-design/react';
import type React from 'react';
import * as styles from './series-card.css';

type SeriesCardProps = {
  title: string;
  thumbnailUrl: string | null;
  storyCount: number;
  children?: React.ReactNode;
};

export const SeriesCard = ({
  title,
  thumbnailUrl,
  storyCount,
  children,
}: SeriesCardProps) => (
  <section className={styles.card} aria-label={title}>
    <img
      className={styles.thumbnail}
      src={thumbnailUrl || '/no-image.png'}
      alt=""
      onError={(event) => {
        event.currentTarget.onerror = null;
        event.currentTarget.src = '/no-image.png';
      }}
    />
    <VStack gap="sm" className={styles.content}>
      <h2 className={styles.title}>{title}</h2>
      <span className={styles.count}>글 {storyCount}개</span>
    </VStack>
    {children && (
      <HStack
        gap="sm"
        align="stretch"
        justify="end"
        wrap
        className={styles.actions}
      >
        {children}
      </HStack>
    )}
  </section>
);
