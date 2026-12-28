import { ColorModeToggle as BaseColorModeToggle } from '@sehee-design/react';
import { useColorMode } from '../hooks/use-color-mode';

export const ColorModeToggle = () => {
  const { mode, isSubmitting, setMode } = useColorMode();

  return (
    <BaseColorModeToggle
      mode={mode}
      onModeChange={setMode}
      disabled={isSubmitting}
    />
  );
};
