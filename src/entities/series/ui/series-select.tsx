import { Select } from '~/shared/ui';
import type { Series } from '../model/entity';
import * as styles from './series-select.css';

type SeriesSelectProps = {
  series: Pick<Series, 'id' | 'title'>[];
  value: string | null;
  onChange: (seriesId: string | null) => void;
  disabled?: boolean;
};

const NO_SERIES_LABEL = '시리즈 없음';

export const SeriesSelect = ({
  series,
  value,
  onChange,
  disabled,
}: SeriesSelectProps) => {
  if (series.length === 0) {
    // 관리 화면 링크를 걸면 쓰던 글을 두고 나가게 되므로 안내만 한다
    return (
      <p className={styles.hint}>
        시리즈에 넣으려면 시리즈 관리에서 먼저 만들어 주세요.
      </p>
    );
  }

  // 선택한 값의 제목을 버튼에 보여 주려면 items로 값과 이름을 알려 줘야 한다
  const items = [
    { value: null, label: NO_SERIES_LABEL },
    ...series.map(({ id, title }) => ({ value: id, label: title })),
  ];

  return (
    <div className={styles.container}>
      <Select.Root
        items={items}
        value={value}
        onValueChange={(next) => onChange(next)}
        disabled={disabled}
      >
        <Select.Label>시리즈</Select.Label>
        <Select.Trigger />
        <Select.Popup>
          {items.map((item) => (
            <Select.Item key={item.value ?? 'none'} value={item.value}>
              {item.label}
            </Select.Item>
          ))}
        </Select.Popup>
      </Select.Root>
    </div>
  );
};
