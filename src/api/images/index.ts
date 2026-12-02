import { COMMON_ERROR } from '~/shared/constants';
import { cloudflareContext } from '~/server/cloudflare/context.server';
import type { Route } from './+types/index';

export const loader = async ({ params, context }: Route.LoaderArgs) => {
  const key = params['*'];

  if (!key) {
    return Response.json(
      { success: false, message: COMMON_ERROR.NOT_FOUND.message },
      { status: COMMON_ERROR.NOT_FOUND.status },
    );
  }

  const { env } = context.get(cloudflareContext);
  const object = await env.IMAGES.get(key);

  if (!object) {
    return Response.json(
      { success: false, message: COMMON_ERROR.NOT_FOUND.message },
      { status: COMMON_ERROR.NOT_FOUND.status },
    );
  }

  const headers = new Headers();

  object.writeHttpMetadata(headers);
  headers.set('etag', object.httpEtag);
  headers.set('cache-control', 'public, max-age=3600');

  return new Response(object.body, { headers });
};
