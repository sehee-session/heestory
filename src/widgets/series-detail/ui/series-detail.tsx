import type { SeriesDetail as SeriesDetailData } from '~/entities/series';
import { StoryCard } from '~/entities/story';
import { UserAuthor } from '~/entities/user';
import { PATHS } from '~/shared/constants';
import { Button, Feedback, Icon, Tabs } from '~/shared/ui';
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

const orders = [
  { label: '1편부터', value: SERIES_STORY_ORDER.ASC, icon: 'sortAsc' },
  { label: '마지막 편부터', value: SERIES_STORY_ORDER.DESC, icon: 'sortDesc' },
] as const;

const toOrder = (value: unknown): SeriesStoryOrder =>
  value === SERIES_STORY_ORDER.DESC
    ? SERIES_STORY_ORDER.DESC
    : SERIES_STORY_ORDER.ASC;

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
  const storiesByOrder = {
    [SERIES_STORY_ORDER.ASC]: numbered,
    [SERIES_STORY_ORDER.DESC]: [...numbered].reverse(),
  };

  return (
    <div className={styles.root}>
      <header className={styles.header}>
        <img
          className={styles.thumbnail}
          src={series.thumbnailUrl || '/no-image.png'}
          alt=""
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = '/no-image.png';
          }}
        />
        <div className={styles.titleRow}>
          <h1 className={styles.title}>{series.title}</h1>
          {canManage && series.author && (
            <Button
              variant="icon"
              aria-label="시리즈 관리"
              to={PATHS.USERS.SERIES(series.author.username)}
            >
              <Icon icon="series" />
            </Button>
          )}
        </div>
        <div className={styles.info}>
          {series.author && <UserAuthor {...series.author} />}
          <span className={styles.count}>글 {series.stories.length}개</span>
        </div>
      </header>
      {series.stories.length === 0 ? (
        <Feedback
          thumbnail={<Icon icon="empty" size={48} />}
          title="아직 이 시리즈에 글이 없습니다."
        />
      ) : (
        <Tabs.Root
          value={order}
          onValueChange={(value) => onOrderChange(toOrder(value))}
        >
          <Tabs.List>
            {orders.map(({ label, value, icon }) => (
              <Tabs.Tab key={value} value={value}>
                <Icon icon={icon} size={16} /> {label}
              </Tabs.Tab>
            ))}
            <Tabs.Indicator />
          </Tabs.List>
          {orders.map(({ value }) => (
            <Tabs.Panel key={value} value={value}>
              <div className={styles.list}>
                {storiesByOrder[value].map(({ number, ...story }) => (
                  <article key={story.id}>
                    <StoryCard
                      {...story}
                      author={<span className={styles.number}>{number}편</span>}
                    />
                  </article>
                ))}
              </div>
            </Tabs.Panel>
          ))}
        </Tabs.Root>
      )}
    </div>
  );
};
