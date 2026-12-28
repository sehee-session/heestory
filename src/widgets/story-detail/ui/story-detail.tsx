import { Typography } from '@sehee-design/react';
import { type Story, StorySeriesNav, StoryThumbnail } from '~/entities/story';
import { DeleteStoryButton } from '~/features/delete-story';
import { EditStoryButton } from '~/features/edit-story';
import { formatDate } from '~/shared/lib';
import { MarkdownViewer } from '~/shared/ui';
import * as styles from './story-detail.css';

export const StoryDetail = ({
  id,
  isOwner = false,
  thumbnailUrl,
  title,
  content,
  createdAt,
  series,
}: Omit<
  Story,
  'id' | 'updatedAt' | 'userKey' | 'userProfiles' | 'seriesId' | 'series'
> & {
  series?: Story['series'];
  id?: Story['id'];
  isOwner?: boolean;
}) => {
  return (
    <div className={styles.root}>
      <StoryThumbnail thumbnailUrl={thumbnailUrl ?? ''} />
      <div className={styles.header}>
        <Typography variant="h1">{title}</Typography>
        {isOwner && id && (
          <div className={styles.actions}>
            <EditStoryButton id={id} />
            <DeleteStoryButton id={id} />
          </div>
        )}
      </div>
      <time dateTime={createdAt?.toISOString()} className={styles.date}>
        {formatDate(createdAt)}
      </time>
      <MarkdownViewer content={content ?? ''} />
      {series && <StorySeriesNav {...series} />}
    </div>
  );
};
