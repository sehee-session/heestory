import { colorModeCookie } from '~/server/color-mode/cookie.server';
import { ACTION_ERROR } from '~/shared/constants';
import { errorResponse } from '~/server/http/error-response.server';
import { methodHandlers } from '~/server/http/method-handlers.server';
import type { Route } from './+types/color-mode';

export const action = methodHandlers({
  PATCH: async ({ request }: Route.ActionArgs) => {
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
  },
});
