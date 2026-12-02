import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { useColorMode } from '../hooks/use-color-mode';
import { ColorModeToggle } from './color-mode';

vi.mock('../hooks/use-color-mode', () => ({ useColorMode: vi.fn() }));

const setup = ({ isDark = false, isSubmitting = false } = {}) => {
  const toggle = vi.fn();

  vi.mocked(useColorMode).mockReturnValue({
    mode: isDark ? 'dark' : 'white',
    isDark,
    isSubmitting,
    toggle,
  });

  const view = render(<ColorModeToggle />);

  return { ...view, toggle };
};

describe('ColorModeToggle', () => {
  it('라이트 모드면 해 아이콘, 다크 모드면 달 아이콘을 보여준다', () => {
    const { container, unmount } = setup({ isDark: false });
    expect(container.querySelector('svg')).toHaveClass('lucide-sun');
    unmount();

    const dark = setup({ isDark: true });
    expect(dark.container.querySelector('svg')).toHaveClass('lucide-moon');
  });

  it('클릭하면 toggle을 호출한다', async () => {
    const { toggle } = setup();

    await userEvent.click(
      screen.getByRole('button', { name: '색상 모드 전환' }),
    );

    expect(toggle).toHaveBeenCalledTimes(1);
  });

  it('요청 중이면 비활성화된다', () => {
    setup({ isSubmitting: true });

    expect(
      screen.getByRole('button', { name: '색상 모드 전환' }),
    ).toBeDisabled();
  });
});
