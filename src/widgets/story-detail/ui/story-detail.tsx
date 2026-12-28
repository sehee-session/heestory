import { Typography, HStack } from '@sehee-design/react';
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
      <HStack gap="sm" align="start" justify="between">
        <Typography variant="h1">{title}</Typography>
        {isOwner && id && (
          <HStack gap="sm">
            <EditStoryButton id={id} />
            <DeleteStoryButton id={id} />
          </HStack>
        )}
      </HStack>
      <Typography
        as="time"
        dateTime={createdAt?.toISOString()}
        variant="caption"
        color="dim"
        className={styles.date}
      >
        {formatDate(createdAt)}
      </Typography>
      <MarkdownViewer content={content ?? ''} />
      {series && <StorySeriesNav {...series} />}
    </div>
  );
};
