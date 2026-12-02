import { COMMON_ERROR } from '~/shared/constants';
import { cloudflareContext } from '~/server/cloudflare/context.server';
import { errorResponse } from '~/server/http/error-response.server';
import { handleApiError } from '~/server/http/handle-api-error.server';
import type { Route } from './+types/index';

export const loader = handleApiError(
  async ({ params, context }: Route.LoaderArgs) => {
    const key = params['*'];

    if (!key) {
      return errorResponse(COMMON_ERROR.NOT_FOUND);
    }

    const { env } = context.get(cloudflareContext);
    const object = await env.IMAGES.get(key);

    if (!object) {
      return errorResponse(COMMON_ERROR.NOT_FOUND);
    }

    const headers = new Headers();

    object.writeHttpMetadata(headers);
    headers.set('etag', object.httpEtag);
    // 업로드 이미지는 uuid 주소라 내용이 바뀌지 않으므로 1년 동안 다시 받지 않게 한다
    headers.set('cache-control', 'public, max-age=31536000, immutable');
    // 저장된 content-type 대로만 해석하게 해서, 이미지가 아닌 내용이 다른 형식으로 실행되지 않게 한다
    headers.set('x-content-type-options', 'nosniff');

    return new Response(object.body, { headers });
  },
);
