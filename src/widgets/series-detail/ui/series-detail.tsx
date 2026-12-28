import {
  Button,
  Feedback,
  Typography,
  VStack,
  buttonClassName,
  HStack,
} from '@sehee-design/react';
import { Link } from 'react-router';
import type { SeriesDetail as SeriesDetailData } from '~/entities/series';
import { StoryCard } from '~/entities/story';
import { UserAuthor } from '~/entities/user';
import { PATHS } from '~/shared/constants';
import { Icon } from '~/shared/ui';
import {
  SERIES_STORY_ORDER,
  type SeriesStoryOrder,
} from '../model/series-story-order';
import * as styles from './series-detail.css';

type SeriesDetailProps = {
  series: SeriesDetailData;
  order: SeriesStoryOrder;
  onOrderChange: (order: SeriesStoryOrder) => void;
  canManage?: boolean;
};

const ORDER_OPTION = {
  [SERIES_STORY_ORDER.ASC]: {
    label: '1편부터',
    next: SERIES_STORY_ORDER.DESC,
  },
  [SERIES_STORY_ORDER.DESC]: {
    label: '최신부터',
    next: SERIES_STORY_ORDER.ASC,
  },
} as const;

export const SeriesDetail = ({
  series,
  order,
  onOrderChange,
  canManage = false,
}: SeriesDetailProps) => {
  const numbered = series.stories.map((story, index) => ({
    ...story,
    number: index + 1,
  }));
  const stories =
    order === SERIES_STORY_ORDER.DESC ? [...numbered].reverse() : numbered;
  const { label, next } = ORDER_OPTION[order];

  return (
    <div className={styles.root}>
      <VStack as="header" gap="sm" className={styles.header}>
        <img
          className={styles.thumbnail}
          src={series.thumbnailUrl || '/no-image.png'}
          alt=""
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = '/no-image.png';
          }}
        />
        <HStack gap="sm" align="start" justify="between">
          <Typography variant="h1">{series.title}</Typography>
          {canManage && series.author && (
            <Link
              className={buttonClassName({ variant: 'icon' })}
              aria-label="시리즈 관리"
              to={PATHS.USERS.SERIES(series.author.username)}
            >
              <Icon icon="series" size={16} />
            </Link>
          )}
        </HStack>
        <HStack gap="sm">
          {series.author && <UserAuthor {...series.author} />}
          <span className={styles.count}>글 {series.stories.length}개</span>
          {series.stories.length > 1 && (
            <Button
              variant="ghost"
              className={styles.order}
              aria-label={`정렬, ${label}`}
              onClick={() => onOrderChange(next)}
            >
              <Icon icon="sort" size={16} /> {label}
            </Button>
          )}
        </HStack>
      </VStack>
      {series.stories.length === 0 ? (
        <Feedback
          thumbnail={<Icon icon="empty" size={48} />}
          title="아직 이 시리즈에 글이 없습니다."
        />
      ) : (
        <VStack divider className={styles.list}>
          {stories.map(({ number, ...story }) => (
            <article key={story.id}>
              <StoryCard
                {...story}
                author={<span className={styles.number}>{number}편</span>}
              />
            </article>
          ))}
        </VStack>
      )}
    </div>
  );
};
