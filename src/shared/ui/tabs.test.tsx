import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { Tabs } from './tabs';
import * as styles from './tabs.css';

const renderTabs = (listClassName?: string) =>
  render(
    <Tabs.Root defaultValue="write">
      <Tabs.List className={listClassName}>
        <Tabs.Tab value="write">Write</Tabs.Tab>
        <Tabs.Tab value="preview">Preview</Tabs.Tab>
        <Tabs.Indicator />
      </Tabs.List>
      <Tabs.Panel value="write">write panel</Tabs.Panel>
      <Tabs.Panel value="preview">preview panel</Tabs.Panel>
    </Tabs.Root>,
  );

describe('Tabs', () => {
  it('defaultValue 탭이 선택된 상태로 시작한다', () => {
    renderTabs();

    expect(screen.getByRole('tab', { name: 'Write' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByText('write panel')).toBeVisible();
    expect(screen.queryByText('preview panel')).not.toBeInTheDocument();
  });

  it('탭을 누르면 해당 패널로 바뀐다', async () => {
    renderTabs();

    await userEvent.click(screen.getByRole('tab', { name: 'Preview' }));

    expect(screen.getByRole('tab', { name: 'Preview' })).toHaveAttribute(
      'aria-selected',
      'true',
    );
    expect(screen.getByText('preview panel')).toBeVisible();
    expect(screen.queryByText('write panel')).not.toBeInTheDocument();
  });

  it('className이 없으면 기본 스타일을, 있으면 넘긴 className을 쓴다', () => {
    const { unmount } = renderTabs();
    expect(screen.getByRole('tablist')).toHaveClass(styles.list);
    expect(screen.getByRole('tab', { name: 'Write' })).toHaveClass(styles.tab);
    unmount();

    renderTabs('custom');
    expect(screen.getByRole('tablist')).toHaveClass('custom');
    expect(screen.getByRole('tablist')).not.toHaveClass(styles.list);
  });
});
