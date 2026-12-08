import { style } from '@vanilla-extract/css';
import { vars } from '~/shared/styles';

const MOBILE = 'screen and (max-width: 600px)';

const box = style({
  borderRadius: vars.radius.md,
  backgroundColor: vars.color.surface,
  color: 'inherit',
  textDecoration: 'none',

  selectors: {
    '&:focus-visible': {
      outline: `2px solid ${vars.color.accent}`,
      outlineOffset: '3px',
    },
  },
});

export const root = style({
  display: 'flex',
  flexDirection: 'column',
  gap: vars.spacing.sm,
  marginTop: vars.spacing.xl,
});

export const series = style([
  box,
  {
    display: 'flex',
    alignItems: 'center',
    gap: vars.spacing.md,
    padding: vars.spacing.md,
  },
]);

export const thumbnail = style({
  display: 'block',
  flex: 'none',
  width: '96px',
  aspectRatio: '16 / 10',
  borderRadius: vars.radius.sm,
  objectFit: 'cover',
  '@media': {
    [MOBILE]: { width: '72px' },
  },
});

export const info = style({
  display: 'flex',
  flex: 1,
  flexDirection: 'column',
  gap: vars.spacing.xs,
  minWidth: 0,
});

export const position = style({
  color: vars.color.textDim,
  fontSize: vars.fontSize.xs,
});

export const seriesTitle = style({
  overflow: 'hidden',
  color: vars.color.text,
  fontSize: vars.fontSize.lg,
  fontWeight: vars.fontWeight.bold,
  whiteSpace: 'nowrap',
  textOverflow: 'ellipsis',
});

export const more = style({
  display: 'flex',
  flex: 'none',
  alignItems: 'center',
  gap: vars.spacing.xs,
  color: vars.color.textDim,
  fontSize: vars.fontSize.sm,
});

export const moreLabel = style({
  '@media': {
    [MOBILE]: { display: 'none' },
  },
});

export const pager = style({
  display: 'grid',
  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
  gap: vars.spacing.sm,
});

export const pagerItem = style([
  box,
  {
    display: 'flex',
    flexDirection: 'column',
    gap: vars.spacing.xs,
    padding: `${vars.spacing.sm} ${vars.spacing.md}`,
  },
]);

export const pagerNext = style([
  pagerItem,
  {
    gridColumn: 2,
    alignItems: 'flex-end',
    textAlign: 'end',
  },
]);

export const pagerLabel = style({
  display: 'inline-flex',
  alignItems: 'center',
  gap: vars.spacing.xs,
  color: vars.color.textDim,
  fontSize: vars.fontSize.xs,
});

export const pagerTitle = style({
  maxWidth: '100%',
  overflow: 'hidden',
  color: vars.color.text,
  fontSize: vars.fontSize.sm,
  fontWeight: vars.fontWeight.semibold,
  whiteSpace: 'nowrap',
  textOverflow: 'ellipsis',
});
