import { type RouteConfig, index, route } from '@react-router/dev/routes';

export default [
  // story
  index('pages/ui/stories.tsx'),
  route('stories/new', 'pages/ui/write-story.tsx'),
  route('stories/:id', 'pages/ui/story.tsx'),
  route('stories/:id/edit', 'pages/ui/edit-story.tsx'),

  // auth
  route('sign-in', 'pages/ui/sign-in.tsx'),

  // user
  route('users/:username/edit', 'pages/ui/edit-user.tsx'),
  route('users/:username', 'pages/ui/user.tsx'),

  // action
  // theme
  route('color-mode', 'api/action/color-mode.ts'),

  // backend
  // auth
  route('api/auth/sign-in', 'api/auth/sign-in.ts'),
  route('api/auth/callback', 'api/auth/callback.ts'),
  route('api/auth/sign-out', 'api/auth/sign-out.ts'),
  route('api/auth/withdrawal', 'api/auth/withdrawal.ts'),

  // story
  route('api/stories/list', 'api/stories/list.ts'),
  route('api/stories/:id', 'api/stories/id.ts'),
  route('api/stories', 'api/stories/index.ts'),

  // user
  route('api/users', 'api/users/index.ts'),
  route('api/users/:id', 'api/users/id.ts'),

  // images
  route('api/images', 'api/images/upload.ts'),
  route('images/*', 'api/images/index.ts'),

  // all-route
  route('*', 'pages/ui/not-found.tsx'),
] satisfies RouteConfig;
