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
  placeholder,
}: {
  value?: string | null;
  onValueChange?: (value: string | null) => void;
  placeholder?: string;
} = {}) =>
  render(
    <Select.Root items={items} value={value} onValueChange={onValueChange}>
      <Select.Label>과일</Select.Label>
      <Select.Trigger placeholder={placeholder} />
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

  it('고른 값이 없으면 placeholder를 흐린 글자로 보여준다', () => {
    renderSelect({ value: null, placeholder: '과일 선택' });

    const placeholder = screen.getByText('과일 선택');
    expect(trigger()).toContainElement(placeholder);
    expect(placeholder).toHaveAttribute('data-placeholder');
  });

  it('값을 고르면 placeholder 대신 그 값의 이름을 보여준다', () => {
    renderSelect({ value: 'pear', placeholder: '과일 선택' });

    expect(trigger()).toHaveTextContent('배');
    expect(trigger()).not.toHaveTextContent('과일 선택');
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
