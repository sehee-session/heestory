import React from 'react';
import {
  getSnapshot,
  MAX_VISIBLE_TOASTS,
  pauseToasts,
  removeToast,
  resumeToasts,
  subscribe,
  type ToastItem as ToastItemType,
  type ToastType,
} from '../lib/toast-store';
import { Button } from './button';
import { Icon } from './icon';
import * as styles from './toast-ui.css';

type ToastIconProps = {
  type: ToastType;
};

type ToastItemProps = {
  toast: ToastItemType;
  index: number;
  offset: number;
  onHeightChange: (id: string, height: number | null) => void;
};

const SWIPE_THRESHOLD = 80;

export const ToastProvider = () => {
  const toasts = React.useSyncExternalStore(
    subscribe,
    getSnapshot,
    getSnapshot,
  );
  const [heights, setHeights] = React.useState<Record<string, number>>({});

  const handleHeightChange = React.useCallback(
    (id: string, height: number | null) => {
      setHeights((previous) => {
        if (height === null) {
          const { [id]: _removed, ...rest } = previous;
          return rest;
        }

        return previous[id] === height
          ? previous
          : { ...previous, [id]: height };
      });
    },
    [],
  );

  const pauseReasons = React.useRef({ hovered: false, focused: false });

  const syncPause = () => {
    const { hovered, focused } = pauseReasons.current;

    if (hovered || focused) {
      pauseToasts();
    } else {
      resumeToasts();
    }
  };

  let index = 0;
  let offset = 0;

  return (
    <div
      className={styles.viewport}
      onPointerEnter={() => {
        pauseReasons.current.hovered = true;
        syncPause();
      }}
      onPointerLeave={() => {
        pauseReasons.current.hovered = false;
        syncPause();
      }}
      onFocus={() => {
        pauseReasons.current.focused = true;
        syncPause();
      }}
      onBlur={(event) => {
        if (event.currentTarget.contains(event.relatedTarget)) return;

        pauseReasons.current.focused = false;
        syncPause();
      }}
    >
      {toasts.map((toast) => {
        const item = (
          <ToastItem
            key={toast.id}
            toast={toast}
            index={index}
            offset={offset}
            onHeightChange={handleHeightChange}
          />
        );

        if (toast.visible) {
          index += 1;
          offset += heights[toast.id] ?? 0;
        }

        return item;
      })}
    </div>
  );
};

const ToastItem = ({
  toast,
  index,
  offset,
  onHeightChange,
}: ToastItemProps) => {
  const { id, type, message, description } = toast;
  const hidden = index >= MAX_VISIBLE_TOASTS;
  const ref = React.useRef<HTMLDivElement>(null);
  const startX = React.useRef<number | null>(null);
  const [drag, setDrag] = React.useState<number | null>(null);
  const [swiped, setSwiped] = React.useState<'left' | 'right' | null>(null);

  if (toast.visible && swiped) {
    setSwiped(null);
  }

  const handlePointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (hidden || !toast.visible) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    if ((event.target as HTMLElement).closest('button')) return;

    startX.current = event.clientX;
    event.currentTarget.setPointerCapture?.(event.pointerId);
    setDrag(0);
  };

  const handlePointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (startX.current === null) return;

    setDrag(event.clientX - startX.current);
  };

  const handlePointerEnd = (event: React.PointerEvent<HTMLDivElement>) => {
    if (startX.current === null) return;

    const distance = event.clientX - startX.current;

    startX.current = null;
    setDrag(null);

    if (event.type === 'pointerup' && Math.abs(distance) >= SWIPE_THRESHOLD) {
      setSwiped(distance < 0 ? 'left' : 'right');
      removeToast(id);
    }
  };

  const swipeX = swiped
    ? swiped === 'left'
      ? '-120%'
      : '120%'
    : `${drag ?? 0}px`;

  React.useEffect(() => {
    const element = ref.current;

    if (!element || typeof ResizeObserver === 'undefined') return;

    const observer = new ResizeObserver(() =>
      onHeightChange(id, element.offsetHeight),
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
      onHeightChange(id, null);
    };
  }, [id, onHeightChange]);

  return (
    <div
      ref={ref}
      role={type === 'error' ? 'alert' : 'status'}
      className={styles.toast}
      style={
        {
          '--toast-index': Math.min(index, MAX_VISIBLE_TOASTS),
          '--toast-offset': offset,
          '--toast-swipe-x': swipeX,
        } as React.CSSProperties
      }
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      data-swiping={drag !== null || undefined}
      data-swiped={swiped ?? undefined}
      data-type={type}
      data-state={toast.visible ? 'open' : 'closing'}
      data-hidden={hidden || undefined}
      aria-hidden={hidden || undefined}
    >
      <ToastIcon key={type} type={type} data-type={type} />

      <div className={styles.content}>
        <div className={styles.message}>{message}</div>

        {description && <div className={styles.description}>{description}</div>}
      </div>

      <Button
        variant="icon"
        type="button"
        aria-label="토스트 닫기"
        onClick={() => removeToast(id)}
      >
        <Icon icon="close" />
      </Button>
    </div>
  );
};

const ToastIcon = ({
  type,
  ...props
}: ToastIconProps & React.HTMLAttributes<SVGElement>) => {
  const iconProps = {
    size: 16,
    strokeWidth: 2,
    'aria-hidden': true as const,
  };

  switch (type) {
    case 'info':
      return (
        <Icon
          icon="toast_info"
          {...iconProps}
          {...props}
          className={styles.iconEnter}
        />
      );

    case 'success':
      return (
        <Icon
          icon="toast_success"
          {...iconProps}
          {...props}
          className={styles.iconEnter}
        />
      );

    case 'error':
      return (
        <Icon
          icon="toast_error"
          {...iconProps}
          {...props}
          className={styles.iconEnter}
        />
      );

    case 'warning':
      return (
        <Icon
          icon="toast_warning"
          {...iconProps}
          {...props}
          className={styles.iconEnter}
        />
      );

    case 'loading':
      return (
        <Icon
          icon="toast_loader"
          {...iconProps}
          {...props}
          className={styles.spinner}
        />
      );

    default:
      return null;
  }
};
