import { globalStyle, style, styleVariants } from '@vanilla-extract/css';
import { vars } from '../styles/theme.css';

const base = style({
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: vars.spacing.sm,
  padding: `${vars.spacing.sm} ${vars.spacing.lg}`,
  borderRadius: vars.radius.md,
  fontSize: vars.fontSize.sm,
  fontWeight: vars.fontWeight.medium,
  lineHeight: 1.5,
  whiteSpace: 'nowrap',
  cursor: 'pointer',
  transition: 'background-color 150ms ease, opacity 150ms ease',

  ':focus-visible': {
    outline: `2px solid ${vars.color.accent}`,
    outlineOffset: '3px',
  },

  ':disabled': {
    opacity: 0.5,
    cursor: 'not-allowed',
  },
});

globalStyle(`${base} > svg`, {
  width: vars.size.md,
  height: vars.size.md,
});

// 배경·테두리 없이 글자만 보이는 가벼운 버튼. 테두리를 투명하게 둬서 다른 변형과 높이를 맞춘다.
const ghost = style({
  backgroundColor: 'transparent',
  color: vars.color.text,
  border: '1px solid transparent',

  ':hover': {
    backgroundColor: vars.color.surface,
  },
});

export const buttonVariants = styleVariants({
  primary: [
    base,
    {
      backgroundColor: vars.color.accent,
      color: vars.color.bg,
      border: `1px solid ${vars.color.accent}`,

      ':hover': {
        opacity: 0.9,
      },
    },
  ],

  secondary: [
    base,
    {
      backgroundColor: vars.color.bg,
      color: vars.color.text,
      border: `1px solid ${vars.color.border}`,

      ':hover': {
        backgroundColor: vars.color.surface,
      },
    },
  ],

  ghost: [base, ghost],

  icon: [
    base,
    ghost,
    {
      padding: 0,
      width: `calc(${vars.fontSize.sm} * 1.5 + ${vars.spacing.sm} * 2 + 2px)`,
      height: `calc(${vars.fontSize.sm} * 1.5 + ${vars.spacing.sm} * 2 + 2px)`,
      border: 'none',
    },
  ],

  warning: [
    base,
    {
      backgroundColor: vars.color.error,
      color: vars.color.bg,
      border: `1px solid ${vars.color.error}`,

      ':hover': {
        opacity: 0.9,
      },
    },
  ],
});
