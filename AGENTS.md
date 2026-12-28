# AGENTS.md

## 아키텍처: FSD (Feature-Sliced Design)

프론트엔드 코드는 FSD 레이어 구조를 따른다. 서버 전용 코드는 FSD 밖(`src/server`, `src/api`)에 둔다. 소스 루트는 `src/`이고, import 별칭은 `~/*` → `src/*`이다.

### 레이어 (위 → 아래)

| 레이어 | 역할 | 예시 |
| --- | --- | --- |
| `pages` | 라우트에 연결되는 화면. 위젯·피처를 조합한다 | `pages/stories/ui/stories.tsx` |
| `widgets` | 여러 피처·엔티티를 조합한 독립적인 UI 블록 | `widgets/header`, `story-list` |
| `features` | 사용자 행동 단위 기능. 슬라이스 이름은 행동(동사-명사)으로 짓는다 | `features/sign-in`, `sign-out`, `withdrawal`, `delete-story` |
| `entities` | 도메인 엔티티 (모델·타입·스키마, 쿼리 훅, 엔티티 UI) | `entities/story`, `user` |
| `shared` | 도메인과 무관한 공용 코드 (UI 키트, lib, 설정, 프로바이더) | `shared/ui`, `shared/lib` |

### FSD 밖 (서버)

| 폴더 | 역할 | 예시 |
| --- | --- | --- |
| `src/api` | React Router 리소스 라우트(서버 엔드포인트). 라우트 등록은 `src/routes.ts`에서 한다 | `api/stories/id.ts` |
| `src/server` | 서버 전용 코드. 도메인·관심사별 폴더로 나눈다 | `server/story/repository.server.ts` |

`src/server` 구성:

| 폴더 | 내용 |
| --- | --- |
| `story`, `series`, `user` | 도메인별 repository, GraphQL 쿼리(`gql/`), 여러 단계가 묶인 도메인 로직(`service.server.ts`) |
| `image` | 이미지 업로드(R2 저장), 안 쓰는 이미지 정리(Worker cron) |
| `auth` | 로그인 사용자 context(`authUserContext`), 화면 loader/action 인증 가드(`requireAuth`, `requireGuest`), API 인증 가드(`requireApiAuth`) |
| `supabase` | Supabase 서버 클라이언트 context, 세션 쿠키를 처리하는 미들웨어, repository 생성 헬퍼, GraphQL 클라이언트(`graphql.server.ts`), 관리자 클라이언트(`admin.server.ts`, secret key는 여기서만 읽는다) |
| `cloudflare` | Worker `env`·`ctx` context |
| `color-mode` | color-mode 쿠키 |
| `http` | API 라우트 헬퍼 (`methodHandlers`, `handleApiError`, `errorResponse`) |
| `route-test-utils.ts` | 라우트·loader 테스트용 context, mock 헬퍼 |

- `src/server`는 `src/api`, `workers`, route 모듈(`root.tsx`, `pages`)의 loader/action/middleware에서만 import한다. 컴포넌트·훅 등 클라이언트 코드에서는 import하지 않는다.
- `src/server`에서 외부로 쓰이는 파일은 이름에 `.server`를 붙인다. React Router가 `.server` 모듈을 클라이언트 번들에서 제외해서, GraphQL 쿼리 같은 서버 코드가 브라우저로 나가지 않는다.
  - O `import { createStoryRepository } from '~/server/story/repository.server';`
- GraphQL 쿼리는 도메인 폴더의 `gql/`에 쿼리 하나당 파일 하나로 둔다. 파일명은 `{동작}-{대상}.ts`, 상수명은 `{동작}_{대상}_GQL`로 짓는다.
  - O `server/story/gql/delete-story.ts` → `export const DELETE_STORY_GQL`
- `src/api`의 에러 응답은 `errorResponse(STORY_ERROR.NOT_FOUND)`로 만든다. 응답 body는 항상 `{ error: string }`이다.
- `src/api`의 action은 `methodHandlers({ POST: async (args) => { ... } })`로 만든다. 등록하지 않은 메서드는 405와 `Allow` 헤더로, 예상하지 못한 예외는 500 `{ error }`로 응답한다.
- `src/api`의 loader는 `handleApiError(async (args) => { ... })`로 감싸서 예상하지 못한 예외를 500 `{ error }`로 돌려준다.
- 로그인이 필요한 API는 `requireApiAuth(context)`로 사용자를 꺼낸다. 세션이 없으면 401 `{ error }` Response를 throw한다. `requireAuth`는 로그인 화면으로 redirect하므로 화면의 loader/action에서만 쓴다.
- repository는 직접 만들지 않고 헬퍼로 만든다. 공개 데이터 조회는 `createPublicRepository(context, createStoryRepository)`, 로그인 사용자 권한(RLS)이 필요하면 `await createSessionRepository(context, createStoryRepository)`를 쓴다. 세션이 없으면 헬퍼가 401 Response를 throw한다.
- 프론트와 서버가 같이 쓰는 타입·스키마·상수는 FSD 쪽(`entities`, 도메인과 무관하면 `shared/constants`)에 두고, 서버 코드는 public API(`~/entities/story`, `~/shared/constants`)로 import한다.

### 규칙

- **import는 아래 레이어 방향으로만 한다.** 같은 레이어의 다른 슬라이스나 위 레이어를 import하지 않는다.
  - 예: `features`는 `entities`, `shared`만 import할 수 있다. `features/withdrawal` → `features/sign-out` import 금지.
- **슬라이스 외부에서는 public API(`index.ts`)로만 import한다.** 슬라이스 내부 파일 경로로 직접 import하지 않는다.
  - O `import { StoryCard } from '~/entities/story';`
  - X `import { StoryCard } from '~/entities/story/ui/story-card';`
  - 예외: `pages`는 맨 위 레이어라 아무도 import하지 않으므로 슬라이스에 `index.ts`를 두지 않는다. `routes.ts`가 슬라이스 안 라우트 파일 경로(`pages/story/ui/story.tsx`)를 직접 가리킨다.
- **`shared`는 세그먼트 배럴(`~/shared/{세그먼트}`)로만 import한다.** `shared`는 슬라이스 없이 세그먼트(`ui`, `lib`, `api`, `constants`, `hooks`, `provider`, `styles`)로 나뉘므로, 세그먼트의 `index.ts`가 public API다. 파일 경로까지 적지 않는다.
  - O `import { formatDate } from '~/shared/lib';`
  - X `import { formatDate } from '~/shared/lib/format-date';`
  - 예외: 테스트의 `vi.mock`과 그 mock을 꺼내 쓰는 import는 파일 경로를 쓴다 (`vi.mock('~/shared/api/fetcher')`). 배럴 경로로 mock하면 배럴의 다른 export까지 전부 가짜가 된다. `~/shared/config/test-utils`도 배럴이 없어 파일 경로로 쓴다.
  - `shared` 안의 파일끼리는 상대 경로(`../lib/extract-headings`)를 써도 된다.
- **한 파일에서 같은 모듈은 import 한 줄로 합친다.** import 경로를 바꾸고 나면 같은 배럴을 가져오는 줄이 두 개가 되지 않았는지 확인한다.
  - O `import { createPageMeta, formatDate } from '~/shared/lib';`
  - X `import { createPageMeta } from '~/shared/lib';` + `import { formatDate } from '~/shared/lib';`
- **요청만 보내는 얇은 훅은 `entities/{도메인}/api`에 둔다.** `useMutation`에 `fetcher` 호출 하나뿐인 훅이 대상이다. features에는 그 훅을 쓰는 UI, 폼 훅(검증·토스트·이동·캐시 처리), 요청 앞뒤 가공 로직만 둔다. 요청 전에 이미지 변환 같은 가공이 끼면 features에 둘 수 있다.
  - O `entities/series/api/use-delete-series.ts`를 `features/delete-series/ui`에서 `import { useDeleteSeries } from '~/entities/series';`로 쓴다.
  - X `features/delete-series/api/use-delete-series.ts`에 요청 훅만 둔다.
- 슬라이스·세그먼트 안에서 새로 만든 것을 밖에서 써야 하면 그 `index.ts`에 export를 추가한다. 안에서만 쓰는 것은 추가하지 않는다.
- FSD 레이어 안에는 서버 전용 코드(repository, GraphQL 쿼리 등)를 두지 않는다. `src/server`에 둔다.
- 세그먼트 구성은 기존 슬라이스를 따른다: `ui`, `model`, `api`, `lib`, `constants`.
- 파일명은 kebab-case를 쓴다 (`story-card.tsx`, `story-card.css.ts`).

## 디자인 시스템

버튼, 입력, 셀렉트, 탭, 카드, 토스트, 확인 창 같은 공용 UI는 `@sehee-design/react`를 쓴다. `shared/ui`에는 디자인 시스템에 없는 것(헤더, 마크다운, 상태 표시 등 앱 전용 조합)만 둔다.

- 버튼 모양의 링크는 `<Link className={buttonClassName({ variant: 'icon' })}>`로 만든다.
- `src/root.tsx`의 `import './shared/styles';`는 첫 줄에 둔다. 라이브러리 CSS가 앱 CSS보다 먼저 불려야 앱의 덮어쓰기가 적용된다.

## 코드 스타일

### 함수는 화살표 함수로 작성한다

컴포넌트, 훅, 유틸 모두 `function` 선언 대신 화살표 함수를 쓴다.

```ts
// O
export const formatDate = (date: Date) => { ... };

export const StoryCard = ({ story }: StoryCardProps) => { ... };

// X
export function formatDate(date: Date) { ... }
```

React Router가 이름으로 찾는 라우트 모듈 export(`loader`, `action`, `meta`, default 컴포넌트 등)도 화살표 함수로 작성한다.

```ts
export const loader = async ({ request }: Route.LoaderArgs) => { ... };

const StoriesPage = () => { ... };
export default StoriesPage;
```

### 타입은 `interface` 대신 `type`으로 정의한다

```ts
// O
type StoryCardProps = {
  story: Story;
};

// X
interface StoryCardProps {
  story: Story;
}
```

확장이 필요하면 intersection(`&`)을 쓴다.

```ts
type ButtonProps = ComponentProps<'button'> & {
  variant: 'primary' | 'ghost';
};
```

## Git

### 브랜치

기능 개발은 `integration`에서 `features/{이슈번호}` 브랜치를 따서 한다.

```bash
git switch integration
git pull
git switch -c features/17
```

브랜치를 처음 만들면 바로 원격과 sync를 맞춘다.

```bash
git push --set-upstream origin features/17
```

### 커밋 메시지

형식은 `{head}: {설명} #{이슈번호}`이다.

```
feat: init get image #17
fix: update user intro api #17
```

| Head               | 설명                                         |
| ------------------ | -------------------------------------------- |
| `feat`             | 기능 추가                                    |
| `fix`              | 버그 수정                                    |
| `design`           | 디자인                                       |
| `!breaking change` | 큰 API 변경                                  |
| `!hotfix`          | 급한 버그                                    |
| `perf`             | 성능 개선                                    |
| `style`            | 코드 포맷 변경                               |
| `refactor`         | 리팩토링                                     |
| `comment`          | 주석 추가                                    |
| `docs`             | 문서 작성                                    |
| `test`             | 테스트                                       |
| `build`            | 빌드 설정, 외부 의존성 변경                  |
| `ci`               | CI 설정 변경                                 |
| `chore`            | 그 외 잡일 (소스·테스트에 영향 없는 설정 등) |
| `revert`           | 이전 커밋 되돌리기                           |
| `rename`           | 파일명 수정                                  |
| `remove`           | 파일 삭제                                    |
