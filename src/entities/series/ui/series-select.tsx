import { Select, VisuallyHidden } from '@sehee-design/react';
import type { Series } from '../model/entity';
import * as styles from './series-select.css';

type SeriesSelectProps = {
  series: Pick<Series, 'id' | 'title'>[];
  value: string | null;
  onChange: (seriesId: string | null) => void;
  disabled?: boolean;
};

const NO_SERIES_LABEL = '시리즈 없음';
const PLACEHOLDER = '시리즈 선택';
const EMPTY_PLACEHOLDER = '시리즈를 먼저 만들어 주세요';

export const SeriesSelect = ({
  series,
  value,
  onChange,
  disabled,
}: SeriesSelectProps) => {
  const isEmpty = series.length === 0;

  const items = series.map(({ id, title }) => ({ value: id, label: title }));

  return (
    <div className={styles.container}>
      <Select.Root
        items={items}
        value={value}
        onValueChange={(next) => onChange(next)}
        disabled={disabled || isEmpty}
      >
        <VisuallyHidden>
          <Select.Label>시리즈</Select.Label>
        </VisuallyHidden>
        <Select.Trigger
          variant="underline"
          placeholder={isEmpty ? EMPTY_PLACEHOLDER : PLACEHOLDER}
        />
        <Select.Popup>
          <Select.Item value={null}>{NO_SERIES_LABEL}</Select.Item>
          {items.map((item) => (
            <Select.Item key={item.value} value={item.value}>
              {item.label}
            </Select.Item>
          ))}
        </Select.Popup>
      </Select.Root>
    </div>
  );
};
