import React from 'react';
import { Link } from 'react-router';
import { PATHS } from '~/shared/constants';
import { Feedback, Icon } from '~/shared/ui';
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
        <img
          className={styles.thumbnail}
          src={thumbnailUrl || '/no-image.png'}
          alt=""
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = '/no-image.png';
          }}
        />
        <div className={styles.content}>
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
          <span className={styles.count}>글 {storyCount}개</span>
        </div>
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
