import React from 'react';
import { useRevalidator } from 'react-router';
import {
  SERIES_TOAST_MESSAGE,
  type SeriesStory,
  useReorderSeries,
} from '~/entities/series';
import { toast } from '~/shared/lib/toast';
import { Button, Icon } from '~/shared/ui';
import { moveItem } from '../lib/move-item';
import * as styles from './reorder-series-list.css';

type ReorderSeriesListProps = {
  seriesId: string;
  stories: Pick<SeriesStory, 'id' | 'title'>[];
  onDone: () => void;
};

// ↑↓로 바꾼 순서는 화면에만 있다가 [순서 저장]을 누르면 한 번에 저장한다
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
      toast.success(SERIES_TOAST_MESSAGE.REORDER_SUCCESS);
      await revalidator.revalidate();
      onDone();
    } catch {
      // 에러 토스트는 ReactQueryProvider의 mutation onError가 띄운다
    }
  };

  return (
    <div className={styles.root}>
      <ol className={styles.list} aria-label="글 순서">
        {items.map((item, index) => (
          <li key={item.id} className={styles.item}>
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
          </li>
        ))}
      </ol>
      <div className={styles.actions}>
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
      </div>
    </div>
  );
};
