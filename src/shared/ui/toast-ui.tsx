import React from 'react';
import {
  getSnapshot,
  removeToast,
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

const MAX_VISIBLE_TOASTS = 3;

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

  let index = 0;
  let offset = 0;

  return (
    <div className={styles.viewport}>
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
        } as React.CSSProperties
      }
      data-type={type}
      data-state={toast.visible ? 'open' : 'closing'}
      data-hidden={hidden || undefined}
      aria-hidden={hidden || undefined}
    >
      <ToastIcon type={type} data-type={type} />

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
      return <Icon icon="toast_info" {...iconProps} {...props} />;

    case 'success':
      return <Icon icon="toast_success" {...iconProps} {...props} />;

    case 'error':
      return <Icon icon="toast_error" {...iconProps} {...props} />;

    case 'warning':
      return <Icon icon="toast_warning" {...iconProps} {...props} />;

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
