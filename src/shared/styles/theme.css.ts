import {
  createGlobalTheme,
  createThemeContract,
  globalStyle,
} from '@vanilla-extract/css';
import { color, shadow } from './color';
import { fontSize, fontWeight, radius, size, spacing } from './size';

export const vars = createThemeContract({
  color: {
    white: null,
    bg: null,
    surface: null,
    border: null,
    text: null,
    textDim: null,

    // color
    accent: null,
    success: null,
    error: null,
  },
  size: {
    xs: null,
    sm: null,
    md: null,
    lg: null,
    xl: null,
    '2xl': null,
    '3xl': null,
  },
  spacing: { xs: null, sm: null, md: null, lg: null, xl: null, '2xl': null },
  radius: { sm: null, md: null, lg: null, full: null },
  fontSize: {
    xs: null,
    sm: null,
    md: null,
    lg: null,
    xl: null,
    '2xl': null,
    '3xl': null,
    '4xl': null,
  },
  fontWeight: { regular: null, medium: null, semibold: null, bold: null },
  shadow: { sm: null, md: null, lg: null },
});

// Light Theme (Default)
createGlobalTheme(':root', vars, {
  color,
  radius,
  size,
  spacing,
  fontSize,
  fontWeight,
  shadow,
});

// 사용자가 직접 dark를 선택한 경우
globalStyle('[data-mode="dark"]', {
  vars: {
    [vars.color.accent]: '#0D9488',
    [vars.color.white]: '#050505',
    [vars.color.bg]: '#0d1117',
    [vars.color.surface]: '#161b22',
    [vars.color.border]: '#21262d',
    [vars.color.text]: '#c9d1d9',
    [vars.color.textDim]: '#6e7681',
    [vars.color.error]: '#DC2626',
    [vars.color.success]: '#16A34A',
  },
});

// OS 설정이 dark일 때
globalStyle(':root:not([data-mode])', {
  '@media': {
    '(prefers-color-scheme: dark)': {
      vars: {
        [vars.color.accent]: '#0D9488',
        [vars.color.white]: '#050505',
        [vars.color.bg]: '#0d1117',
        [vars.color.surface]: '#161b22',
        [vars.color.border]: '#21262d',
        [vars.color.text]: '#c9d1d9',
        [vars.color.textDim]: '#6e7681',
        [vars.color.error]: '#DC2626',
        [vars.color.success]: '#16A34A',
      },
    },
  },
});
