import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { useColorMode } from '../hooks/use-color-mode';
import type { ColorMode } from '../constants';
import { ColorModeToggle } from './color-mode';

vi.mock('../hooks/use-color-mode', () => ({ useColorMode: vi.fn() }));

const setup = ({ mode = 'system' as ColorMode, isSubmitting = false } = {}) => {
  const setMode = vi.fn();

  vi.mocked(useColorMode).mockReturnValue({ mode, isSubmitting, setMode });
  render(<ColorModeToggle />);

  return { setMode, actor: userEvent.setup() };
};

const trigger = () => screen.getByRole('combobox', { name: '색상 모드' });

describe('ColorModeToggle', () => {
  it.each([
    ['light', '라이트'],
    ['dark', '다크'],
    ['system', '기기 설정'],
  ] as const)('%s 모드를 %s(으)로 알려 준다', (mode, label) => {
    setup({ mode });

    expect(trigger()).toHaveAccessibleDescription(label);
  });

  it('기기 설정을 고르면 system으로 바꾼다', async () => {
    const { actor, setMode } = setup({ mode: 'dark' });

    await actor.click(trigger());
    await actor.click(screen.getByRole('option', { name: '기기 설정' }));

    expect(setMode).toHaveBeenCalledWith('system');
  });

  it('요청 중이면 비활성화된다', () => {
    setup({ isSubmitting: true });

    expect(trigger()).toBeDisabled();
  });
});
