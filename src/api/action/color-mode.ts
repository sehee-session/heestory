import { colorModeCookie } from '~/server/color-mode/cookie.server';
import { ACTION_ERROR } from '~/shared/constants';
import { errorResponse } from '~/server/http/error-response.server';
import { checkMethod } from '~/server/http/method.server';
import { handleApiError } from '~/server/http/handle-api-error.server';
import type { Route } from './+types/color-mode';

export const action = handleApiError(async ({ request }: Route.ActionArgs) => {
  const methodError = checkMethod(request, ['PATCH']);

  if (methodError) {
    return methodError;
  }

  const formData = await request.formData();
  const mode = formData.get('mode');

  if (mode !== 'dark' && mode !== 'white') {
    return errorResponse(ACTION_ERROR.COLOR_MODE);
  }

  return Response.json(
    { success: true, mode },
    {
      headers: {
        'Set-Cookie': await colorModeCookie.serialize(mode),
      },
    },
  );
});
