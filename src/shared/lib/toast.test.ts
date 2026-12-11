import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { toast } from './toast';
import { getSnapshot, removeAllToasts, TOAST_EXIT_MS } from './toast-store';

describe('toast', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    removeAllToasts();
  });

  afterEach(() => {
    removeAllToasts();
    vi.useRealTimers();
  });

  it('기본 호출은 default 타입 토스트를 추가하고 id를 돌려준다', () => {
    const id = toast('hello');

    expect(id).toMatch(/^toast-\d+$/);
    expect(getSnapshot()[0]).toMatchObject({
      id,
      type: 'default',
      message: 'hello',
      duration: 4000,
      visible: true,
    });
  });

  it.each(['info', 'success', 'error', 'warning'] as const)(
    'toast.%s 는 해당 타입으로 추가한다',
    (type) => {
      toast[type]('message');

      expect(getSnapshot()[0].type).toBe(type);
    },
  );

  it('호출할 때마다 새로운 id를 만든다', () => {
    expect(toast('a')).not.toBe(toast('b'));
  });

  it('loading 토스트는 기본적으로 자동으로 사라지지 않는다', () => {
    toast.loading('loading...');

    expect(getSnapshot()[0].duration).toBe(Infinity);

    vi.advanceTimersByTime(60_000);
    expect(getSnapshot()[0].visible).toBe(true);
  });

  it('description과 duration 옵션을 반영한다', () => {
    toast.info('title', { description: 'detail', duration: 1000 });

    expect(getSnapshot()[0]).toMatchObject({
      description: 'detail',
      duration: 1000,
    });

    vi.advanceTimersByTime(1000);
    expect(getSnapshot()[0].visible).toBe(false);
  });

  it('id 옵션을 주면 기존 토스트를 수정한다 (loading → success 패턴)', () => {
    const id = toast.loading('saving...');

    toast.success('saved', { id });

    expect(getSnapshot()).toHaveLength(1);
    expect(getSnapshot()[0]).toMatchObject({
      id,
      type: 'success',
      message: 'saved',
      duration: 4000,
    });
  });

  it('다른 토스트가 3개 넘게 쌓여도 loading 토스트가 남아 결과로 바뀐다', () => {
    const id = toast.loading('saving...');
    ['a', 'b', 'c'].forEach((message) => toast(message));

    toast.success('saved', { id });

    expect(getSnapshot()).toHaveLength(4);
    expect(getSnapshot().find((item) => item.id === id)).toMatchObject({
      type: 'success',
      message: 'saved',
    });
  });

  it('닫히는 중인 토스트에 결과가 오면 지우지 않고 다시 보여준다', () => {
    const id = toast.loading('saving...');
    toast.dismiss(id);

    toast.success('saved', { id });
    vi.advanceTimersByTime(TOAST_EXIT_MS);

    expect(getSnapshot()).toHaveLength(1);
    expect(getSnapshot()[0]).toMatchObject({ id, visible: true });
  });

  it('dismiss(id)는 해당 토스트만 닫는다', () => {
    const first = toast('a');
    const second = toast('b');

    toast.dismiss(first);

    const byId = Object.fromEntries(getSnapshot().map((t) => [t.id, t]));
    expect(byId[first].visible).toBe(false);
    expect(byId[second].visible).toBe(true);
  });

  it('dismiss()는 모든 토스트를 제거한다', () => {
    toast('a');
    toast('b');

    toast.dismiss();

    expect(getSnapshot()).toEqual([]);
  });
});
