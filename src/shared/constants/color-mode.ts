export type ColorMode = 'light' | 'dark' | 'system';

export type SavedColorMode = Exclude<ColorMode, 'system'>;

export type ColorModeRootData = { colorMode: SavedColorMode | null };
