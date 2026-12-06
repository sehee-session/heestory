import React from 'react';
import { Link } from 'react-router';
import { PATHS } from '~/shared/constants';
import { formatDate } from '../lib/format-date';
import type { Story } from '../model/entity';
import * as styles from './story-card.css';
import { StoryThumbnail } from './story-thumbnail';

type StoryCardProps = Pick<
  Story,
  'id' | 'thumbnailUrl' | 'title' | 'summary' | 'createdAt'
> & {
  author?: React.ReactNode;
};

export const StoryCard = ({
  id,
  thumbnailUrl,
  title,
  summary,
  createdAt,
  author,
}: StoryCardProps) => {
  const titleId = React.useId();

  return (
    <div className={styles.root}>
      <Link
        to={PATHS.STORY.DETAIL(id)}
        className={styles.card}
        aria-labelledby={titleId}
      >
        <StoryThumbnail thumbnailUrl={thumbnailUrl} />
        <div className={styles.content}>
          <h2 id={titleId} className={styles.title}>
            {title}
          </h2>
          <p className={styles.summary}>{summary}</p>
        </div>
      </Link>
      <div className={styles.meta}>
        {author}
        <time className={styles.date} dateTime={createdAt?.toISOString()}>
          {formatDate(createdAt)}
        </time>
      </div>
    </div>
  );
};
