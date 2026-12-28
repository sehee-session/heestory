import { globalStyle } from '@vanilla-extract/css';

globalStyle('a', {
  textDecoration: 'none',
});

globalStyle('html', {
  scrollbarGutter: 'stable',
});

globalStyle('body', {
  margin: 'auto',
  maxWidth: '767px',
});

globalStyle('.root', {
  minHeight: '100vh',
  isolation: 'isolate',
});
