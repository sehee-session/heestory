import React from 'react';
import { useFetcher, useRouteLoaderData } from 'react-router';
import type { ColorMode, ColorModeRootData } from '../constants';

type ColorModeActionData = { success: boolean };

const DARK_QUERY = '(prefers-color-scheme: dark)';

const subscribeSystemDark = (onChange: () => void) => {
  if (typeof window.matchMedia !== 'function') return () => {};

  const query = window.matchMedia(DARK_QUERY);
  query.addEventListener('change', onChange);

  return () => query.removeEventListener('change', onChange);
};

const getSystemDark = () =>
  typeof window.matchMedia === 'function' &&
  window.matchMedia(DARK_QUERY).matches;

const getServerSystemDark = () => false;

const applyColorMode = (mode: ColorMode | null) => {
  if (mode) {
    document.documentElement.dataset.theme = mode;
  } else {
    delete document.documentElement.dataset.theme;
  }
};

export const useColorMode = () => {
  const rootData = useRouteLoaderData<ColorModeRootData>('root');
  const [savedMode, setSavedMode] = React.useState<ColorMode | null>(
    rootData?.colorMode ?? null,
  );
  const isSystemDark = React.useSyncExternalStore(
    subscribeSystemDark,
    getSystemDark,
    getServerSystemDark,
  );
  const mode: ColorMode = savedMode ?? (isSystemDark ? 'dark' : 'light');
  const fetcher = useFetcher<ColorModeActionData>();

  const previousModeRef = React.useRef<ColorMode | null | undefined>(undefined);
  const wasSubmittingRef = React.useRef(false);

  React.useEffect(() => {
    const previousMode = previousModeRef.current;

    if (previousMode === undefined) return;

    if (fetcher.state !== 'idle') {
      wasSubmittingRef.current = true;
      return;
    }

    if (!wasSubmittingRef.current) return;

    previousModeRef.current = undefined;
    wasSubmittingRef.current = false;

    if (fetcher.data?.success !== true) {
      applyColorMode(previousMode);
      setSavedMode(previousMode);
    }
  }, [fetcher.state, fetcher.data]);

  const toggle = () => {
    if (fetcher.state !== 'idle') return;

    const nextMode: ColorMode = mode === 'dark' ? 'light' : 'dark';

    previousModeRef.current = savedMode;
    wasSubmittingRef.current = false;

    applyColorMode(nextMode);
    setSavedMode(nextMode);

    fetcher.submit(
      { mode: nextMode },
      { method: 'patch', action: '/color-mode' },
    );
  };

  return {
    mode,
    isDark: mode === 'dark',
    isSubmitting: fetcher.state !== 'idle',
    toggle,
  };
};
