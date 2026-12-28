import { Card } from '@sehee-design/react';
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
  <Card.Root direction="horizontal" role="region" aria-label={title}>
    <Card.Thumbnail src={thumbnailUrl} fallbackSrc="/no-image.png" />
    <Card.Content>
      <Card.Title>{title}</Card.Title>
      <Card.Description>글 {storyCount}개</Card.Description>
    </Card.Content>
    {children && (
      <Card.Actions className={styles.actions}>{children}</Card.Actions>
    )}
  </Card.Root>
);
