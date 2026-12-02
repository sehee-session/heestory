import { data } from 'react-router';
import { IMAGE_ERROR, IMAGE_UPLOAD } from '~/shared/constants';
import { requireAuth } from '~/server/auth/require-auth.server';
import { cloudflareContext } from '~/server/cloudflare/context.server';
import { uploadImage } from '~/server/image/upload.server';
import { errorResponse } from '~/server/http/error-response.server';
import { checkMethod } from '~/server/http/method.server';
import { handleApiError } from '~/server/http/handle-api-error.server';
import type { Route } from './+types/upload';

export const action = handleApiError(
  async ({ request, context }: Route.ActionArgs) => {
    const methodError = checkMethod(request, ['POST']);

    if (methodError) {
      return methodError;
    }

    const user = requireAuth(request, context);

    const contentLength = Number(request.headers.get('content-length') ?? 0);

    if (contentLength > IMAGE_UPLOAD.MAX_REQUEST_SIZE) {
      return errorResponse(IMAGE_ERROR.TOO_LARGE);
    }

    let formData: FormData;

    try {
      formData = await request.formData();
    } catch {
      return errorResponse(IMAGE_ERROR.FILE_REQUIRED);
    }

    const file = formData.get(IMAGE_UPLOAD.FIELD);

    if (!(file instanceof File)) {
      return errorResponse(IMAGE_ERROR.FILE_REQUIRED);
    }

    const { env } = context.get(cloudflareContext);
    const result = await uploadImage(env.IMAGES, { file, userId: user.id });

    if (!result.ok) {
      return errorResponse(result.error);
    }

    return data({ url: result.url }, { status: 201 });
  },
);
