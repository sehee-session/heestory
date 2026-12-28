import { VisuallyHidden, VStack } from '@sehee-design/react';
import { Link } from 'react-router';
import { PATHS } from '~/shared/constants';
import { Icon } from '~/shared/ui';
import type { StorySeries } from '../model/entity';
import * as styles from './story-series-nav.css';

export const StorySeriesNav = ({
  id,
  title,
  thumbnailUrl,
  number,
  total,
  prev,
  next,
}: StorySeries) => {
  return (
    <VStack as="nav" gap="sm" aria-label="시리즈" className={styles.root}>
      <Link to={PATHS.SERIES.DETAIL(id)} className={styles.series}>
        <img
          className={styles.thumbnail}
          src={thumbnailUrl || '/no-image.png'}
          alt=""
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = '/no-image.png';
          }}
        />
        <span className={styles.info}>
          <span className={styles.position}>
            시리즈 · <span aria-hidden>{`${number}/${total}편`}</span>
            <VisuallyHidden>{`${total}편 중 ${number}편`}</VisuallyHidden>
          </span>
          <span className={styles.seriesTitle}>{title}</span>
        </span>
        <span className={styles.more}>
          <span className={styles.moreLabel}>시리즈 보러가기</span>
          <Icon icon="next" size={16} aria-hidden />
        </span>
      </Link>
      {(prev || next) && (
        <div className={styles.pager}>
          {prev && (
            <Link
              to={PATHS.STORY.DETAIL(prev.id)}
              rel="prev"
              className={styles.pagerItem}
            >
              <span className={styles.pagerLabel}>
                <Icon icon="prev" size={14} aria-hidden /> 이전 글
              </span>
              <span className={styles.pagerTitle}>
                {`${prev.number}편 · ${prev.title}`}
              </span>
            </Link>
          )}
          {next && (
            <Link
              to={PATHS.STORY.DETAIL(next.id)}
              rel="next"
              className={styles.pagerNext}
            >
              <span className={styles.pagerLabel}>
                다음 글 <Icon icon="next" size={14} aria-hidden />
              </span>
              <span className={styles.pagerTitle}>
                {`${next.number}편 · ${next.title}`}
              </span>
            </Link>
          )}
        </div>
      )}
    </VStack>
  );
};
