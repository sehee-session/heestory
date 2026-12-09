import { type RouteConfig, index, route } from '@react-router/dev/routes';

export default [
  index('pages/stories/ui/stories.tsx'),
  route('stories/new', 'pages/write-story/ui/write-story.tsx'),
  route('stories/:id', 'pages/story/ui/story.tsx'),
  route('stories/:id/edit', 'pages/edit-story/ui/edit-story.tsx'),

  route('sign-in', 'pages/sign-in/ui/sign-in.tsx'),

  route('users/:username/edit', 'pages/edit-user/ui/edit-user.tsx'),
  route('users/:username/series', 'pages/manage-series/ui/manage-series.tsx'),
  route('users/:username', 'pages/user/ui/user.tsx'),

  route('series/:id', 'pages/series/ui/series.tsx'),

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

  route('*', 'pages/not-found/ui/not-found.tsx'),
] satisfies RouteConfig;
