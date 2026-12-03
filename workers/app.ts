import { createRequestHandler, RouterContextProvider } from 'react-router';
import { cloudflareContext } from '~/server/cloudflare/context.server';
import { runImageCleanup } from '~/server/image/cleanup.server';

const requestHandler = createRequestHandler(
  () => import('virtual:react-router/server-build'),
  import.meta.env.MODE,
);

export default {
  async fetch(request, env, ctx) {
    const context = new RouterContextProvider();

    context.set(cloudflareContext, { env, ctx });

    return requestHandler(request, context);
  },

  async scheduled(_controller, env, ctx) {
    ctx.waitUntil(runImageCleanup(env));
  },
} satisfies ExportedHandler<Env>;
