import { Card, Typography } from '@sehee-design/react';
import React from 'react';
import { Link } from 'react-router';
import { PATHS } from '~/shared/constants';
import { formatDate } from '~/shared/lib';
import type { Story } from '../model/entity';
import * as styles from './story-card.css';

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
    <Card.Root>
      <Link
        to={PATHS.STORY.DETAIL(id)}
        className={styles.link}
        aria-labelledby={titleId}
      >
        <Card.Thumbnail src={thumbnailUrl} fallbackSrc="/no-image.png" />
        <Card.Content>
          <Card.Title id={titleId}>{title}</Card.Title>
          <Card.Description>{summary}</Card.Description>
        </Card.Content>
      </Link>
      <Card.Footer>
        {author}
        <Typography
          as="time"
          variant="caption"
          className={styles.date}
          dateTime={createdAt?.toISOString()}
        >
          {formatDate(createdAt)}
        </Typography>
      </Card.Footer>
    </Card.Root>
  );
};
