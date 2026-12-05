import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Select } from './select';

const items = [
  { value: 'apple', label: '사과' },
  { value: 'pear', label: '배' },
];

const renderSelect = ({
  value = 'apple',
  onValueChange = vi.fn(),
}: {
  value?: string;
  onValueChange?: (value: string | null) => void;
} = {}) =>
  render(
    <Select.Root items={items} value={value} onValueChange={onValueChange}>
      <Select.Label>과일</Select.Label>
      <Select.Trigger />
      <Select.Popup>
        {items.map((item) => (
          <Select.Item key={item.value} value={item.value}>
            {item.label}
          </Select.Item>
        ))}
      </Select.Popup>
    </Select.Root>,
  );

const trigger = () => screen.getByRole('combobox', { name: '과일' });

describe('Select', () => {
  it('Label이 버튼 이름이 되고, 버튼에는 고른 값의 이름이 보인다', () => {
    renderSelect({ value: 'pear' });

    expect(trigger()).toHaveTextContent('배');
  });

  it('열면 항목 목록이 나오고 고른 항목이 선택 상태다', async () => {
    const user = userEvent.setup();
    renderSelect({ value: 'pear' });

    await user.click(trigger());

    const options = await screen.findAllByRole('option');
    expect(options.map((option) => option.textContent)).toEqual(['사과', '배']);
    expect(screen.getByRole('option', { name: '배' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByRole('option', { name: '사과' })).toHaveAttribute(
      'aria-selected',
      'false',
    );
  });

  it('항목을 고르면 onValueChange로 그 값을 알린다', async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn();
    renderSelect({ onValueChange });

    await user.click(trigger());
    await user.click(await screen.findByRole('option', { name: '배' }));

    expect(onValueChange).toHaveBeenCalledWith('pear', expect.anything());
  });
});
