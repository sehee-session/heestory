import React from 'react';
import {
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  isRouteErrorResponse,
  useRouteError,
  useRouteLoaderData,
} from 'react-router';
import { supabaseMiddleware } from '~/server/supabase/middleware.server';
import { authUserContext } from '~/server/auth/context.server';
import type { Route } from './+types/root';
import { StatusUI } from './widgets/status-page';
import { getColorMode } from '~/server/color-mode/cookie.server';
import type { AuthRootData } from './entities/user';
import { SITE_NAME, type ColorModeRootData } from './shared/constants';
import { pageTitle } from './shared/lib';
import { ReactQueryProvider } from './shared/provider';
import './shared/styles';
import { ToastProvider } from './shared/ui';

export const meta = ({ error }: Route.MetaArgs) => {
  if (!error) return [{ title: SITE_NAME }];

  return [
    {
      title: pageTitle(
        isRouteErrorResponse(error) ? `${error.status} 오류` : '오류',
      ),
    },
  ];
};

// Inter는 한글이 없어 OS마다 다른 한글 폰트가 섞여 그려졌다(Windows에서 제목 높낮이가 어긋남).
// 한글과 영문이 한 폰트에 든 Pretendard를 필요한 글자만 나눠 받는 dynamic subset으로 불러온다.
export const links: Route.LinksFunction = () => [
  {
    rel: 'preconnect',
    href: 'https://cdn.jsdelivr.net',
    crossOrigin: 'anonymous',
  },
  {
    rel: 'stylesheet',
    href: 'https://cdn.jsdelivr.net/gh/orioncactus/pretendard@v1.3.9/dist/web/variable/pretendardvariable-dynamic-subset.min.css',
    crossOrigin: 'anonymous',
  },
];

export const middleware: Route.MiddlewareFunction[] = [supabaseMiddleware];

export const loader = async ({ request, context }: Route.LoaderArgs) => {
  return {
    colorMode: await getColorMode(request),
    user: context.get(authUserContext),
  } satisfies AuthRootData & ColorModeRootData;
};

export const Layout = ({ children }: { children: React.ReactNode }) => {
  const rootData = useRouteLoaderData<typeof loader>('root');

  return (
    <html lang="ko" data-mode={rootData?.colorMode ?? undefined}>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <Meta />
        <Links />
      </head>
      <body>
        <ToastProvider />
        <div className="root">{children}</div>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
};

const App = () => {
  return (
    <ReactQueryProvider>
      <Outlet />
    </ReactQueryProvider>
  );
};

export default App;

export const ErrorBoundary = () => {
  const error = useRouteError();

  if (isRouteErrorResponse(error)) {
    return (
      <StatusUI
        code={`${error.status} ${error.statusText}`}
        title={error.statusText}
        description={
          typeof error.data === 'string'
            ? error.data
            : '요청을 처리할 수 없습니다.'
        }
      />
    );
  }

  return (
    <StatusUI
      code="500 Internal Server Error"
      title="문제가 발생했습니다."
      description="예상하지 못한 오류가 발생했습니다. 잠시 후 다시 시도해 주세요."
    />
  );
};
