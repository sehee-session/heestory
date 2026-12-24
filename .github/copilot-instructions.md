# Project Rules

`AGENTS.md` is the source of truth. This file is a short summary for Copilot; update both together.

## Feature-Sliced Design

Source root is `src/`, and `~/*` maps to `src/*`.

Layers, from top to bottom: `pages` → `widgets` → `features` → `entities` → `shared`.

- Import only from layers below. Never import from a higher layer or from another slice in the same layer.
- Import slices through their public API (`~/entities/story`), not internal files. `pages` slices have no `index.ts`.
- Import `shared` through segment barrels (`~/shared/ui`, `~/shared/lib`), not file paths.
  - Exception: tests may use file paths for `vi.mock` and for `~/shared/config/test-utils`.
- Keep server-only code out of FSD layers.
- Hooks that only send one request (`useMutation` with a single `fetcher` call) belong in `entities/{domain}/api`.

## Server Code

- Server code lives in `src/server` (logic) and `src/api` (resource routes, registered in `src/routes.ts`).
- Files in `src/server` used from outside end with `.server`.
- Import `src/server` only from `src/api`, `workers`, and route module `loader`/`action`/`middleware`.
- Each GraphQL query gets its own file in the domain's `gql/` folder (`delete-story.ts` → `DELETE_STORY_GQL`).
- Create repositories with `createPublicRepository` or `createSessionRepository`.

## API Routes

- Define actions with `methodHandlers({ POST: async (args) => { ... } })`.
- Wrap loaders with `handleApiError`.
- Get the signed-in user with `requireApiAuth(context)` (401). `requireAuth` redirects, so use it only in page loaders and actions.
- Return errors with `errorResponse(...)`. The body is always `{ error: string }`.

## Code Style

- Write arrow functions, not `function` declarations, including React Router route exports.
- Use `type`, not `interface`.
- Use kebab-case file names.

## Commit Messages

Format: `<prefix>: <description> #<issue-number>`, with a short English description.

Prefixes: `feat`, `fix`, `design`, `!breaking change`, `!hotfix`, `perf`, `style`, `refactor`, `comment`, `docs`, `test`, `build`, `ci`, `chore`, `revert`, `rename`, `remove`.

Never invent an issue number.
