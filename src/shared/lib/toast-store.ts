export type ToastType =
  'default' | 'info' | 'success' | 'error' | 'warning' | 'loading';

export type ToastItem = {
  id: string;
  type: ToastType;
  message: React.ReactNode;
  description?: React.ReactNode;
  duration?: number;
  visible: boolean;
};

export const TOAST_EXIT_MS = 300;
export const MAX_VISIBLE_TOASTS = 3;

let toasts: ToastItem[] = [];

const listeners = new Set<() => void>();
const timers = new Map<string, ReturnType<typeof setTimeout>>();
const removalTimers = new Map<string, ReturnType<typeof setTimeout>>();
const deadlines = new Map<string, number>();
const remaining = new Map<string, number>();
let paused = false;

export const subscribe = (listener: () => void) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

export const getSnapshot = () => toasts;

const emit = () => {
  listeners.forEach((listener) => listener());
};

const startTimer = (id: string, duration: number) => {
  deadlines.set(id, Date.now() + duration);

  timers.set(
    id,
    setTimeout(() => {
      timers.delete(id);
      deadlines.delete(id);
      removeToast(id);
    }, duration),
  );
};

const clearTimer = (id: string) => {
  const timer = timers.get(id);

  if (timer) {
    clearTimeout(timer);
  }

  timers.delete(id);
  deadlines.delete(id);
  remaining.delete(id);
};

const scheduleRemoval = (id: string, duration: number) => {
  clearTimer(id);

  if (duration === Infinity) return;

  if (paused) {
    remaining.set(id, duration);
    return;
  }

  startTimer(id, duration);
};

export const pauseToasts = () => {
  if (paused) return;

  paused = true;

  timers.forEach((timer, id) => {
    clearTimeout(timer);
    remaining.set(id, Math.max(0, (deadlines.get(id) ?? 0) - Date.now()));
  });

  timers.clear();
  deadlines.clear();
};

export const resumeToasts = () => {
  if (!paused) return;

  paused = false;

  const pending = [...remaining];

  remaining.clear();
  pending.forEach(([id, duration]) => startTimer(id, duration));
};

export const addToast = (toast: ToastItem) => {
  toasts = [{ ...toast, visible: true }, ...toasts];
  scheduleRemoval(toast.id, toast.duration ?? 4000);
  emit();
};

export const updateToast = (id: string, updates: Partial<ToastItem>) => {
  const removalTimer = removalTimers.get(id);

  if (removalTimer) {
    clearTimeout(removalTimer);
    removalTimers.delete(id);
  }

  const position = toasts.findIndex((toast) => toast.id === id);
  const visibleBefore = toasts
    .slice(0, position)
    .filter((toast) => toast.visible).length;

  toasts = toasts.map((toast) =>
    toast.id === id ? { ...toast, ...updates, visible: true } : toast,
  );

  if (position > 0 && visibleBefore >= MAX_VISIBLE_TOASTS) {
    toasts = [toasts[position], ...toasts.filter((_, i) => i !== position)];
  }

  const updated = toasts.find((toast) => toast.id === id);

  if (updated) {
    scheduleRemoval(id, updated.duration ?? 3000);
  }

  emit();
};

export const removeToast = (id: string) => {
  const toast = toasts.find((item) => item.id === id);

  if (!toast || !toast.visible) return;

  clearTimer(id);

  toasts = toasts.map((item) =>
    item.id === id ? { ...item, visible: false } : item,
  );

  emit();

  const removalTimer = setTimeout(() => {
    toasts = toasts.filter((item) => item.id !== id);
    removalTimers.delete(id);

    if (toasts.length === 0) {
      resumeToasts();
    }

    emit();
  }, TOAST_EXIT_MS);

  removalTimers.set(id, removalTimer);
};

export const removeAllToasts = () => {
  timers.forEach(clearTimeout);
  removalTimers.forEach(clearTimeout);

  timers.clear();
  removalTimers.clear();
  deadlines.clear();
  remaining.clear();
  paused = false;

  toasts = [];
  emit();
};
