import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import {
  addToast,
  getSnapshot,
  pauseToasts,
  removeAllToasts,
  removeToast,
  resumeToasts,
  subscribe,
  TOAST_EXIT_MS,
  updateToast,
  type ToastItem,
} from './toast-store';

const createToast = (id: string, overrides: Partial<ToastItem> = {}) => ({
  id,
  type: 'default' as const,
  message: `message ${id}`,
  visible: true,
  ...overrides,
});

describe('toast-store', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    removeAllToasts();
  });

  afterEach(() => {
    removeAllToasts();
    vi.useRealTimers();
  });

  it('새 토스트를 맨 앞에 추가하고 3개를 넘어도 지우지 않는다', () => {
    ['1', '2', '3', '4'].forEach((id) => addToast(createToast(id)));

    expect(getSnapshot().map(({ id }) => id)).toEqual(['4', '3', '2', '1']);
  });

  it('추가·수정·삭제 시 구독자에게 알린다', () => {
    const listener = vi.fn();
    const unsubscribe = subscribe(listener);

    addToast(createToast('1'));
    updateToast('1', { message: 'updated' });
    expect(listener).toHaveBeenCalledTimes(2);

    unsubscribe();
    addToast(createToast('2'));
    expect(listener).toHaveBeenCalledTimes(2);
  });

  it('기본 4초 후 숨기고, 퇴장 시간 뒤 목록에서 제거한다', () => {
    addToast(createToast('1'));

    vi.advanceTimersByTime(3999);
    expect(getSnapshot()[0].visible).toBe(true);

    vi.advanceTimersByTime(1);
    expect(getSnapshot()[0].visible).toBe(false);

    vi.advanceTimersByTime(TOAST_EXIT_MS);
    expect(getSnapshot()).toEqual([]);
  });

  it('duration이 Infinity면 자동으로 제거하지 않는다', () => {
    addToast(createToast('1', { duration: Infinity }));

    vi.advanceTimersByTime(60_000);

    expect(getSnapshot()).toHaveLength(1);
  });

  it('updateToast는 내용을 바꾸고 타이머를 다시 시작한다', () => {
    addToast(createToast('1', { type: 'loading', duration: Infinity }));

    updateToast('1', { type: 'success', message: 'done' });

    expect(getSnapshot()[0]).toMatchObject({
      type: 'success',
      message: 'done',
      visible: true,
    });

    // loading 토스트의 duration(Infinity)이 유지되므로 사라지지 않는다
    vi.advanceTimersByTime(60_000);
    expect(getSnapshot()[0].visible).toBe(true);

    updateToast('1', { duration: 1000 });
    vi.advanceTimersByTime(1000);
    expect(getSnapshot()[0].visible).toBe(false);
  });

  it('이미 숨겨진 토스트를 다시 제거해도 아무 일도 일어나지 않는다', () => {
    addToast(createToast('1'));
    removeToast('1');

    const listener = vi.fn();
    subscribe(listener);
    removeToast('1');

    expect(listener).not.toHaveBeenCalled();
  });

  it('removeAllToasts는 목록과 대기 중인 타이머를 모두 비운다', () => {
    addToast(createToast('1'));
    addToast(createToast('2'));

    removeAllToasts();
    expect(getSnapshot()).toEqual([]);

    vi.runAllTimers();
    expect(getSnapshot()).toEqual([]);
  });

  it('닫힌 토스트는 퇴장 시간이 지나기 전에는 목록에 남아 있다', () => {
    addToast(createToast('1'));
    removeToast('1');

    vi.advanceTimersByTime(TOAST_EXIT_MS - 1);
    expect(getSnapshot()).toHaveLength(1);

    vi.advanceTimersByTime(1);
    expect(getSnapshot()).toEqual([]);
  });

  describe('일시정지', () => {
    it('멈추면 시간이 지나도 사라지지 않고, 다시 시작하면 남은 시간부터 센다', () => {
      addToast(createToast('1'));

      vi.advanceTimersByTime(1000);
      pauseToasts();

      vi.advanceTimersByTime(60_000);
      expect(getSnapshot()[0].visible).toBe(true);

      resumeToasts();

      vi.advanceTimersByTime(2999);
      expect(getSnapshot()[0].visible).toBe(true);

      vi.advanceTimersByTime(1);
      expect(getSnapshot()[0].visible).toBe(false);
    });

    it('멈춘 동안 들어온 토스트는 다시 시작한 뒤 자기 duration만큼 지나야 사라진다', () => {
      pauseToasts();
      addToast(createToast('1', { duration: 2000 }));

      vi.advanceTimersByTime(60_000);
      expect(getSnapshot()[0].visible).toBe(true);

      resumeToasts();

      vi.advanceTimersByTime(1999);
      expect(getSnapshot()[0].visible).toBe(true);

      vi.advanceTimersByTime(1);
      expect(getSnapshot()[0].visible).toBe(false);
    });

    it('멈춘 채로 토스트가 모두 없어지면 멈춤이 풀려 다음 토스트가 사라진다', () => {
      addToast(createToast('1'));
      pauseToasts();
      removeToast('1');
      vi.advanceTimersByTime(TOAST_EXIT_MS);
      expect(getSnapshot()).toEqual([]);

      addToast(createToast('2'));
      vi.advanceTimersByTime(4000);

      expect(getSnapshot()[0].visible).toBe(false);
    });
  });

  describe('갱신 시 순서', () => {
    const ids = () => getSnapshot().map(({ id }) => id);

    beforeEach(() => {
      ['1', '2', '3', '4', '5'].forEach((id) =>
        addToast(createToast(id, { duration: Infinity })),
      );
    });

    it('숨겨진 자리(4번째 이후)의 토스트가 갱신되면 맨 앞으로 온다', () => {
      expect(ids()).toEqual(['5', '4', '3', '2', '1']);

      updateToast('2', { type: 'success' });

      expect(ids()).toEqual(['2', '5', '4', '3', '1']);
    });

    it('보이는 자리(3번째까지)의 토스트가 갱신되면 순서가 그대로다', () => {
      updateToast('3', { type: 'success' });
      updateToast('4', { type: 'success' });

      expect(ids()).toEqual(['5', '4', '3', '2', '1']);
    });
  });
});
