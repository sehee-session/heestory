import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import React from 'react';
import { describe, expect, it, vi } from 'vitest';

import { VisuallyHidden } from '@sehee-design/react';
import { SeriesSelect } from './series-select';

const series = [
  { id: 's1', title: '회고록' },
  { id: 's2', title: 'vitest 공부' },
];

const renderSeriesSelect = (initialValue: string | null = null) => {
  const onChange = vi.fn();

  const Harness = () => {
    const [value, setValue] = React.useState(initialValue);

    return (
      <SeriesSelect
        series={series}
        value={value}
        onChange={(next) => {
          onChange(next);
          setValue(next);
        }}
      />
    );
  };

  render(<Harness />);

  return { onChange, user: userEvent.setup() };
};

const trigger = () => screen.getByRole('combobox', { name: '시리즈' });

describe('SeriesSelect', () => {
  it('처음 값이 null이면 placeholder "시리즈 선택"을 보여준다', () => {
    renderSeriesSelect();

    expect(trigger()).toHaveTextContent('시리즈 선택');
  });

  it('라벨 "시리즈"는 숨기고 버튼 이름으로만 쓴다', () => {
    renderSeriesSelect();
    render(<VisuallyHidden>기준</VisuallyHidden>);
    const hiddenClass = screen.getByText('기준').className;

    const label = screen.getByText('시리즈');
    expect(label.parentElement).toHaveClass(hiddenClass);
    expect(trigger()).toHaveAttribute('aria-labelledby', label.id);
  });

  it('값이 시리즈 id면 그 시리즈 제목을 보여준다', () => {
    renderSeriesSelect('s2');

    expect(trigger()).toHaveTextContent('vitest 공부');
  });

  it('"시리즈 없음"을 맨 위에, 그 아래 내 시리즈를 받은 순서대로 보여준다', async () => {
    const { user } = renderSeriesSelect();

    await user.click(trigger());

    const options = await screen.findAllByRole('option');
    expect(options.map((option) => option.textContent)).toEqual([
      '시리즈 없음',
      '회고록',
      'vitest 공부',
    ]);
  });

  it('시리즈를 고르면 그 id를 넘긴다', async () => {
    const { onChange, user } = renderSeriesSelect();

    await user.click(trigger());
    await user.click(await screen.findByRole('option', { name: '회고록' }));

    expect(onChange).toHaveBeenLastCalledWith('s1');
    expect(trigger()).toHaveTextContent('회고록');
  });

  it('시리즈가 골라진 상태에서 "시리즈 없음"을 고르면 null을 넘긴다', async () => {
    const { onChange, user } = renderSeriesSelect('s1');

    await user.click(trigger());
    await user.click(
      await screen.findByRole('option', { name: '시리즈 없음' }),
    );

    expect(onChange).toHaveBeenLastCalledWith(null);
    expect(trigger()).toHaveTextContent('시리즈 선택');
  });

  it('내 시리즈가 없으면 고르기를 막고 안내 문구를 placeholder로 보여준다', async () => {
    const user = userEvent.setup();
    render(<SeriesSelect series={[]} value={null} onChange={vi.fn()} />);

    expect(trigger()).toBeDisabled();
    expect(trigger()).toHaveTextContent('시리즈를 먼저 만들어 주세요');

    await user.click(trigger());
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
