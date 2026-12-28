import { Card, Feedback } from '@sehee-design/react';
import React from 'react';
import { Link } from 'react-router';
import { PATHS } from '~/shared/constants';
import { Icon } from '~/shared/ui';
import type { SeriesSummary } from '../model/entity';
import * as styles from './series-grid.css';

type SeriesGridProps = {
  series: SeriesSummary[];
};

const SeriesGridItem = ({
  id,
  title,
  thumbnailUrl,
  storyCount,
}: SeriesSummary) => {
  const titleId = React.useId();

  return (
    <li>
      <Link
        to={PATHS.SERIES.DETAIL(id)}
        className={styles.card}
        aria-labelledby={titleId}
      >
        <Card.Root>
          <Card.Thumbnail src={thumbnailUrl} fallbackSrc="/no-image.png" />
          <Card.Content>
            <Card.Title id={titleId}>{title}</Card.Title>
            <Card.Description>글 {storyCount}개</Card.Description>
          </Card.Content>
        </Card.Root>
      </Link>
    </li>
  );
};

export const SeriesGrid = ({ series }: SeriesGridProps) => {
  if (series.length === 0) {
    return (
      <Feedback
        thumbnail={<Icon icon="empty" size={48} />}
        title="아직 시리즈가 없습니다."
      />
    );
  }

  return (
    <ul className={styles.grid}>
      {series.map((item) => (
        <SeriesGridItem key={item.id} {...item} />
      ))}
    </ul>
  );
};
