import { globalStyle, style } from '@vanilla-extract/css';
import { vars } from '../styles';

export const root = style({
  color: vars.color.text,
});

globalStyle(
  `${root} h1,
  ${root} h2,
  ${root} h3,
  ${root} h4,
  ${root} h5,
  ${root} h6`,
  {
    marginTop: vars.spacing.lg,
    marginBottom: vars.spacing.lg,
  },
);
globalStyle(
  `${root} li,
  ${root} p,
  ${root} img,
  ${root} table,
  ${root} ul,
  ${root} ol`,
  {
    marginTop: vars.spacing.md,
    marginBottom: vars.spacing.md,
  },
);

globalStyle(`${root} h1`, {
  fontSize: vars.fontSize['3xl'],
});

globalStyle(`${root} h2`, {
  fontSize: vars.fontSize['2xl'],
});

globalStyle(`${root} h3`, {
  fontSize: vars.fontSize.xl,
});

globalStyle(`${root} h4`, {
  fontSize: vars.fontSize.lg,
});

globalStyle(`${root} h5`, {
  fontSize: vars.fontSize.md,
});

globalStyle(`${root} h6`, {
  fontSize: vars.fontSize.sm,
});

globalStyle(`${root} p`, {
  fontSize: vars.fontSize.sm,
});

globalStyle(`${root} strong`, {
  fontWeight: vars.fontWeight.bold,
});
globalStyle(`${root} em`, {
  fontStyle: 'italic',
});
globalStyle(`${root} del`, {
  textDecoration: 'line-through',
});

globalStyle(`${root} a`, {});
globalStyle(`${root} a:hover`, {});
globalStyle(`${root} a:focus-visible`, {});

globalStyle(`${root} ul, ${root} ol`, {
  paddingLeft: vars.spacing.md,
  margin: 0,
  fontWeight: vars.fontWeight.medium,
});

const listStyles = ['disc', 'circle', 'square'] as const;
listStyles.forEach((listStyleType, index) => {
  const selector = `${root} ${'ul '.repeat(index)}ul:not(.contains-task-list)`;

  globalStyle(selector, {
    listStyleType,
  });

  globalStyle(`${selector} > li::marker`, {
    color: vars.color.accent,
  });
});

globalStyle(`${root} ol`, {
  listStyle: 'none',
  counterReset: 'list-counter',
  paddingLeft: 0,
});

globalStyle(`${root} ol > li`, {
  position: 'relative',
  counterIncrement: 'list-counter',
  paddingLeft: vars.spacing.lg,
  marginBottom: vars.spacing.sm,
});

globalStyle(`${root} ol > li::before`, {
  content: 'counter(list-counter)',
  position: 'absolute',
  left: 0,
  top: 0,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxSizing: 'border-box',
  color: vars.color.accent,
});

globalStyle(`${root} blockquote`, {
  padding: vars.spacing.md,
  borderRight: 1,
  borderTop: 1,
  borderBottom: 1,
  borderColor: vars.color.border,
  borderLeftColor: vars.color.accent,
  borderLeftWidth: vars.size.xs,
  borderStyle: 'solid',
  marginTop: vars.spacing.md,
  marginBottom: vars.spacing.md,
});
globalStyle(`${root} blockquote p`, {
  margin: vars.spacing.sm,
});

globalStyle(`${root} pre`, {
  padding: vars.size.lg,
  borderRadius: vars.radius.md,
  background: vars.color.surface,
  color: vars.color.text,
  overflowX: 'auto',
});
globalStyle(`${root} :not(pre) > code`, {
  backgroundColor: vars.color.text,
  color: vars.color.bg,
  padding: vars.spacing.xs,
  marginTop: `-${vars.spacing.xs}`,
  marginBottom: `-${vars.spacing.xs}`,
  borderRadius: vars.radius.sm,
  fontSize: vars.fontSize.xs,
});

const syntaxColors = [
  [['comment', 'quote'], vars.color.syntaxComment],
  [
    ['keyword', 'doctag', 'template-tag', 'selector-tag', 'deletion'],
    vars.color.syntaxKeyword,
  ],
  [['string', 'regexp'], vars.color.syntaxString],
  [
    ['number', 'literal', 'attr', 'attribute', 'variable.constant_'],
    vars.color.syntaxConstant,
  ],
  [['title', 'section'], vars.color.syntaxFunction],
  [['type', 'built_in', 'title.class_'], vars.color.syntaxType],
  [['name', 'selector-class', 'addition'], vars.color.syntaxTag],
] as const;

syntaxColors.forEach(([scopes, color]) => {
  globalStyle(scopes.map((scope) => `${root} .hljs-${scope}`).join(', '), {
    color,
  });
});

globalStyle(`${root} img`, {
  display: 'block',
  width: '100%',
  height: 'auto',
});

export const tableWrapper = style({
  overflowX: 'auto',
});

globalStyle(`${root} table`, {
  width: '100%',
  borderCollapse: 'collapse',
});

globalStyle(`${root} thead`, {
  fontWeight: vars.fontWeight.semibold,
});

globalStyle(`${root} tbody`, {
  color: vars.color.text,
});

globalStyle(`${root} tbody tr:nth-child(odd)`, {
  backgroundColor: vars.color.surface,
});

globalStyle(`${root} tbody tr:nth-child(even)`, {
  backgroundColor: vars.color.bg,
});

globalStyle(`${root} thead tr`, {
  borderBottom: `1px solid ${vars.color.border}`,
});

globalStyle(`${root} th, ${root} td`, {
  padding: `${vars.spacing.sm} ${vars.spacing.md}`,
  textAlign: 'left',
  verticalAlign: 'top',
  whiteSpace: 'nowrap',
});

globalStyle(`${root} th`, {
  fontWeight: vars.fontWeight.semibold,
  backgroundColor: vars.color.white,
});

globalStyle(`${root} hr`, {
  border: 0,
  borderTop: `1px solid ${vars.color.border}`,
  marginTop: vars.spacing.xl,
  marginBottom: vars.spacing.xl,
});

globalStyle(`${root} sup`, {
  fontSize: vars.fontSize.xs,
  lineHeight: 1,
});

globalStyle(`${root} sup a`, {
  color: vars.color.accent,
  textDecoration: 'none',
  fontWeight: vars.fontWeight.semibold,
});

globalStyle(`${root} sup a::before`, {
  content: '"⌜"',
  fontSize: vars.fontSize.md,
  marginInlineEnd: '-0.14em',
});

globalStyle(`${root} sup a::after`, {
  content: '"⌟"',
  fontSize: vars.fontSize.md,
  marginInlineStart: '-0.14em',
});

globalStyle(`${root} section[data-footnotes]`, {
  marginTop: vars.spacing.xl,
  paddingTop: vars.spacing.md,
  borderTop: `1px solid ${vars.color.border}`,
  fontSize: vars.fontSize.sm,
  color: vars.color.text,
});

globalStyle(`${root} section[data-footnotes] a`, {
  color: vars.color.accent,
  textDecoration: 'none',
});

globalStyle(`${root} section[data-footnotes] li`, {
  overflowWrap: 'anywhere',
});

globalStyle(`${root} section[data-footnotes] ol > li::before`, {
  content: '"[" counter(list-counter) "]"',
  position: 'absolute',
  left: 0,
  top: 0,
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxSizing: 'border-box',
  color: vars.color.accent,
});

export const codeBlock = style({
  position: 'relative',
});

export const copyButton = style({
  position: 'absolute',
  top: vars.spacing.sm,
  right: vars.spacing.sm,
  width: vars.size.xl,
  height: vars.size.xl,
  padding: 0,
  boxSizing: 'border-box',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  cursor: 'pointer',
});

globalStyle(`${codeBlock} pre`, {
  margin: 0,
});
