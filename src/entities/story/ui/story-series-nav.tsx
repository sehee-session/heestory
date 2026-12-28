import { Image, VisuallyHidden, VStack, Typography } from '@sehee-design/react';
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
        <Image
          className={styles.thumbnail}
          src={thumbnailUrl}
          fallbackSrc="/no-image.png"
          alt=""
        />
        <VStack gap="xs" className={styles.info}>
          <Typography as="span" variant="caption" color="dim">
            시리즈 · <span aria-hidden>{`${number}/${total}편`}</span>
            <VisuallyHidden>{`${total}편 중 ${number}편`}</VisuallyHidden>
          </Typography>
          <span className={styles.seriesTitle}>{title}</span>
        </VStack>
        <Typography
          as="span"
          variant="small"
          color="dim"
          className={styles.more}
        >
          <span className={styles.moreLabel}>시리즈 보러가기</span>
          <Icon icon="next" aria-hidden />
        </Typography>
      </Link>
      {(prev || next) && (
        <div className={styles.pager}>
          {prev && (
            <Link
              to={PATHS.STORY.DETAIL(prev.id)}
              rel="prev"
              className={styles.pagerItem}
            >
              <Typography
                as="span"
                variant="caption"
                color="dim"
                className={styles.pagerLabel}
              >
                <Icon icon="prev" size={14} aria-hidden /> 이전 글
              </Typography>
              <Typography
                as="span"
                variant="small"
                className={styles.pagerTitle}
              >
                {`${prev.number}편 · ${prev.title}`}
              </Typography>
            </Link>
          )}
          {next && (
            <Link
              to={PATHS.STORY.DETAIL(next.id)}
              rel="next"
              className={styles.pagerNext}
            >
              <Typography
                as="span"
                variant="caption"
                color="dim"
                className={styles.pagerLabel}
              >
                다음 글 <Icon icon="next" size={14} aria-hidden />
              </Typography>
              <Typography
                as="span"
                variant="small"
                className={styles.pagerTitle}
              >
                {`${next.number}편 · ${next.title}`}
              </Typography>
            </Link>
          )}
        </div>
      )}
    </VStack>
  );
};
