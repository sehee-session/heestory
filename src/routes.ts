import { type RouteConfig, index, route } from '@react-router/dev/routes';

export default [
  index('pages/ui/stories.tsx'),
  route('stories/new', 'pages/ui/write-story.tsx'),
  route('stories/:id', 'pages/ui/story.tsx'),
  route('stories/:id/edit', 'pages/ui/edit-story.tsx'),

  route('sign-in', 'pages/ui/sign-in.tsx'),

  route('users/:username/edit', 'pages/ui/edit-user.tsx'),
  route('users/:username/series', 'pages/ui/manage-series.tsx'),
  route('users/:username', 'pages/ui/user.tsx'),

  route('series/:id', 'pages/ui/series.tsx'),

  route('color-mode', 'api/action/color-mode.ts'),

  route('api/auth/sign-in', 'api/auth/sign-in.ts'),
  route('api/auth/callback', 'api/auth/callback.ts'),
  route('api/auth/sign-out', 'api/auth/sign-out.ts'),
  route('api/auth/withdrawal', 'api/auth/withdrawal.ts'),

  route('api/stories/list', 'api/stories/list.ts'),
  route('api/stories/:id', 'api/stories/id.ts'),
  route('api/stories', 'api/stories/index.ts'),

  route('api/series/:id/order', 'api/series/order.ts'),
  route('api/series/:id', 'api/series/id.ts'),
  route('api/series', 'api/series/index.ts'),

  route('api/users', 'api/users/index.ts'),
  route('api/users/:id', 'api/users/id.ts'),

  route('api/images', 'api/images/upload.ts'),
  route('images/*', 'api/images/index.ts'),

  route('*', 'pages/ui/not-found.tsx'),
] satisfies RouteConfig;
