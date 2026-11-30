import { globalStyle, keyframes, style } from '@vanilla-extract/css';
import { vars } from '../styles';

const fadeIn = keyframes({
  from: {
    opacity: 0,
    transform: `translateY(calc(-100% - ${vars.spacing.md}))`,
  },
  to: {
    opacity: 1,
    transform: 'translateY(0)',
  },
});

const fadeOut = keyframes({
  from: {
    opacity: 1,
    transform: 'translateY(0)',
  },
  to: {
    opacity: 0,
    transform: `translateY(calc(-100% - ${vars.spacing.md}))`,
  },
});

const spin = keyframes({
  to: { transform: 'rotate(360deg)' },
});

export const viewport = style({
  position: 'fixed',
  top: vars.spacing.lg,
  left: '50%',
  transform: 'translateX(-50%)',
  zIndex: 9999,

  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 0,

  width: 'calc(100% - 2rem)',
  maxWidth: '24rem',
  padding: vars.spacing.sm,

  pointerEvents: 'none',
});

// 겹쳐진 토스트 간격
globalStyle(`${viewport} > * + *`, {
  marginTop: `calc(${vars.size['3xl']} * -1)`,
});

globalStyle(`${viewport}:hover > * + *`, {
  marginTop: vars.spacing.sm,
});

globalStyle(`${viewport} > :nth-child(1)`, {
  zIndex: 3,
  transform: 'scale(1)',
  width: '100%',
});

globalStyle(`${viewport} > :nth-child(2)`, {
  zIndex: 2,
  transform: 'scale(0.95)',
  width: '95%',
});

globalStyle(`${viewport} > :nth-child(3)`, {
  zIndex: 1,
  transform: 'scale(0.9)',
  width: '90%',
});

globalStyle(`${viewport}:hover > *`, {
  transform: 'scale(1)',
  width: '100%',
});

export const toast = style({
  display: 'flex',
  alignItems: 'center',
  gap: vars.spacing.md,

  width: '100%',
  padding: vars.spacing.md,

  borderRadius: vars.radius.lg,
  background: vars.color.bg,
  color: vars.color.text,

  boxShadow: vars.shadow.md,

  pointerEvents: 'auto',
  animation: `${fadeIn} 500ms ease-out both`,

  transformOrigin: 'center',
  transition: 'transform 500ms ease, margin-bottom 180ms ease',

  selectors: {
    '&[data-state="closing"]': {
      animation: `${fadeOut} 500ms ease-in both`,
      pointerEvents: 'none',
    },
  },

  '@media': {
    '(prefers-reduced-motion: reduce)': {
      animation: 'none',
      transition: 'none',

      selectors: {
        '&[data-state="closing"]': {
          animation: 'none',
        },
      },
    },
  },
});

globalStyle(`${toast} [data-type="success"]`, {
  color: vars.color.success,
});
globalStyle(`${toast} [data-type="default"], ${toast} [data-type="info"]`, {
  color: vars.color.text,
});
globalStyle(`${toast} [data-type="error"]`, { color: vars.color.error });
globalStyle(`${toast} [data-type="warning"]`, {});

export const content = style({
  display: 'flex',
  flex: 1,
  flexDirection: 'column',
  gap: vars.spacing.xs,
  minWidth: 0,
});

export const message = style({
  fontSize: vars.fontSize.sm,
  fontWeight: vars.fontWeight.medium,
  lineHeight: 1.5,
  wordBreak: 'break-word',
});

export const description = style({
  fontSize: vars.fontSize.xs,
  color: vars.color.text,
  lineHeight: 1.5,
  wordBreak: 'break-word',
});

export const spinner = style({
  flexShrink: 0,
  animation: `${spin} 1s linear infinite`,

  '@media': {
    '(prefers-reduced-motion: reduce)': {
      animation: 'none',
    },
  },
});
