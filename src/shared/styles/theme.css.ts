import {
  assignVars,
  createGlobalTheme,
  createThemeContract,
  globalStyle,
} from '@vanilla-extract/css';
import { color, darkColor, shadow } from './color';
import { fontSize, fontWeight, radius, size, spacing } from './size';

export const vars = createThemeContract({
  color: {
    white: null,
    bg: null,
    surface: null,
    border: null,
    text: null,
    textDim: null,

    accent: null,
    success: null,
    error: null,

    syntaxComment: null,
    syntaxKeyword: null,
    syntaxString: null,
    syntaxConstant: null,
    syntaxFunction: null,
    syntaxType: null,
    syntaxTag: null,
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

createGlobalTheme(':root', vars, {
  color,
  radius,
  size,
  spacing,
  fontSize,
  fontWeight,
  shadow,
});

globalStyle('[data-mode="dark"]', {
  colorScheme: 'dark',
  vars: assignVars(vars.color, darkColor),
});

globalStyle(':root:not([data-mode])', {
  '@media': {
    '(prefers-color-scheme: dark)': {
      colorScheme: 'dark',
      vars: assignVars(vars.color, darkColor),
    },
  },
});
