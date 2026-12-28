import { Button, Divider, HStack, VStack } from '@sehee-design/react';
import React from 'react';
import { useRevalidator } from 'react-router';
import { type SeriesStory, useReorderSeries } from '~/entities/series';
import { Icon } from '~/shared/ui';
import { moveItem } from '../lib/move-item';
import * as styles from './reorder-series-list.css';

type ReorderSeriesListProps = {
  seriesId: string;
  stories: Pick<SeriesStory, 'id' | 'title'>[];
  onDone: () => void;
};

export const ReorderSeriesList = ({
  seriesId,
  stories,
  onDone,
}: ReorderSeriesListProps) => {
  const [items, setItems] = React.useState(stories);
  const mutation = useReorderSeries();
  const revalidator = useRevalidator();

  const isChanged = items.some((item, index) => item.id !== stories[index]?.id);

  const move = (index: number, direction: -1 | 1) =>
    setItems((current) => moveItem(current, index, direction));

  const handleSave = async () => {
    try {
      await mutation.mutateAsync({
        id: seriesId,
        storyIds: items.map((item) => item.id),
      });
      await revalidator.revalidate();
      onDone();
    } catch {}
  };

  return (
    <VStack gap="sm" className={styles.root}>
      <ol className={styles.list} aria-label="글 순서">
        {items.map((item, index) => (
          <li key={item.id}>
            {index > 0 && <Divider decorative />}
            <div className={styles.item}>
              <span className={styles.order}>{index + 1}</span>
              <span className={styles.title}>{item.title}</span>
              <span className={styles.moves}>
                <Button
                  type="button"
                  variant="icon"
                  aria-label={`${item.title} 위로`}
                  disabled={index === 0}
                  onClick={() => move(index, -1)}
                >
                  <Icon icon="up" />
                </Button>
                <Button
                  type="button"
                  variant="icon"
                  aria-label={`${item.title} 아래로`}
                  disabled={index === items.length - 1}
                  onClick={() => move(index, 1)}
                >
                  <Icon icon="down" />
                </Button>
              </span>
            </div>
          </li>
        ))}
      </ol>
      <HStack gap="sm" align="stretch" justify="end">
        <Button type="button" variant="ghost" onClick={onDone}>
          취소
        </Button>
        <Button
          type="button"
          disabled={!isChanged || mutation.isPending}
          onClick={handleSave}
        >
          순서 저장
        </Button>
      </HStack>
    </VStack>
  );
};
