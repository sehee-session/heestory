import React from 'react';
import { useFetcher, useRouteLoaderData } from 'react-router';
import type { ColorMode } from '../actions/color-mode.server';

type ColorModeActionData = { success: boolean };

const applyColorMode = (mode: ColorMode) => {
  document.documentElement.dataset.mode = mode;
};

export const useColorMode = () => {
  const rootData = useRouteLoaderData<typeof import('~/root').loader>('root');
  const [mode, setMode] = React.useState<ColorMode>(
    rootData?.colorMode ?? 'white',
  );
  const fetcher = useFetcher<ColorModeActionData>();

  // 저장 요청 전 모드. 저장이 실패하면 이 값으로 되돌린다.
  const previousModeRef = React.useRef<ColorMode | null>(null);
  // submit 후 fetcher가 실제로 요청 상태를 거쳤는지 (요청 전 idle과 요청 후 idle을 구분)
  const wasSubmittingRef = React.useRef(false);

  React.useEffect(() => {
    const previousMode = previousModeRef.current;

    if (previousMode === null) return;

    if (fetcher.state !== 'idle') {
      wasSubmittingRef.current = true;
      return;
    }

    if (!wasSubmittingRef.current) return;

    previousModeRef.current = null;
    wasSubmittingRef.current = false;

    if (fetcher.data?.success !== true) {
      applyColorMode(previousMode);
      setMode(previousMode);
    }
  }, [fetcher.state, fetcher.data]);

  const toggle = () => {
    if (fetcher.state !== 'idle') return;

    const nextMode: ColorMode = mode === 'dark' ? 'white' : 'dark';

    previousModeRef.current = mode;
    wasSubmittingRef.current = false;

    applyColorMode(nextMode);
    setMode(nextMode);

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
