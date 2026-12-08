import { MarkdownViewer } from '~/shared/ui';
import { formatDate } from '../lib/format-date';
import type { Story } from '../model/entity';
import * as styles from './story-detail.css';
import { StorySeriesNav } from './story-series-nav';
import { StoryThumbnail } from './story-thumbnail';

export const StoryDetail = ({
  thumbnailUrl,
  title,
  content,
  createdAt,
  series,
  actions,
}: Omit<
  Story,
  'id' | 'updatedAt' | 'userKey' | 'userProfiles' | 'seriesId' | 'series'
> & {
  series?: Story['series'];
  actions?: React.ReactNode;
}) => {
  return (
    <div className={styles.root}>
      <StoryThumbnail thumbnailUrl={thumbnailUrl ?? ''} />
      <div className={styles.header}>
        <h1>{title}</h1>
        {actions && <div className={styles.actions}>{actions}</div>}
      </div>
      <time dateTime={createdAt?.toISOString()} className={styles.date}>
        {formatDate(createdAt)}
      </time>
      <MarkdownViewer content={content ?? ''} />
      {series && <StorySeriesNav {...series} />}
    </div>
  );
};
