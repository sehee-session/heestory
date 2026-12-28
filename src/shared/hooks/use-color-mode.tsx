import React from 'react';
import { useFetcher, useRouteLoaderData } from 'react-router';
import type {
  ColorMode,
  ColorModeRootData,
  SavedColorMode,
} from '../constants';

type ColorModeActionData = { success: boolean };

const applyColorMode = (mode: SavedColorMode | null) => {
  if (mode) {
    document.documentElement.dataset.theme = mode;
  } else {
    delete document.documentElement.dataset.theme;
  }
};

export const useColorMode = () => {
  const rootData = useRouteLoaderData<ColorModeRootData>('root');
  const [savedMode, setSavedMode] = React.useState<SavedColorMode | null>(
    rootData?.colorMode ?? null,
  );
  const mode: ColorMode = savedMode ?? 'system';
  const fetcher = useFetcher<ColorModeActionData>();

  const previousModeRef = React.useRef<SavedColorMode | null | undefined>(
    undefined,
  );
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

  const setMode = (nextMode: ColorMode) => {
    if (fetcher.state !== 'idle' || nextMode === mode) return;

    const nextSavedMode = nextMode === 'system' ? null : nextMode;

    previousModeRef.current = savedMode;
    wasSubmittingRef.current = false;

    applyColorMode(nextSavedMode);
    setSavedMode(nextSavedMode);

    fetcher.submit(
      { mode: nextMode },
      { method: 'patch', action: '/color-mode' },
    );
  };

  return {
    mode,
    isSubmitting: fetcher.state !== 'idle',
    setMode,
  };
};
