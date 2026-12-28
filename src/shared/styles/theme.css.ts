import { vars as seheeVars } from '@sehee-design/react';
import {
  assignVars,
  createGlobalTheme,
  createThemeContract,
  globalStyle,
} from '@vanilla-extract/css';
import { darkSyntaxColor, shadow, syntaxColor } from './color';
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

const themeColor = {
  white: seheeVars.color.onAccent,
  bg: seheeVars.color.bg,
  surface: seheeVars.color.surface,
  border: seheeVars.color.border,
  text: seheeVars.color.text,
  textDim: seheeVars.color.textDim,
  accent: seheeVars.color.accent,
  success: seheeVars.color.success,
  error: seheeVars.color.danger,
};

createGlobalTheme(':root', vars, {
  color: { ...themeColor, ...syntaxColor },
  radius,
  size,
  spacing,
  fontSize,
  fontWeight,
  shadow,
});

const darkSyntax = assignVars(
  {
    syntaxComment: vars.color.syntaxComment,
    syntaxKeyword: vars.color.syntaxKeyword,
    syntaxString: vars.color.syntaxString,
    syntaxConstant: vars.color.syntaxConstant,
    syntaxFunction: vars.color.syntaxFunction,
    syntaxType: vars.color.syntaxType,
    syntaxTag: vars.color.syntaxTag,
  },
  darkSyntaxColor,
);

globalStyle('[data-theme="dark"]', { vars: darkSyntax });

globalStyle(':root:not([data-theme])', {
  '@media': {
    '(prefers-color-scheme: dark)': { vars: darkSyntax },
  },
});
