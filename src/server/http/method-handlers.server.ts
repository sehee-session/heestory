import { handleApiError } from './handle-api-error.server';
import { checkMethod } from './method.server';

// React Router는 GET을 loader로, 나머지 메서드를 action으로 보낸다
export type ActionMethod = 'POST' | 'PUT' | 'PATCH' | 'DELETE';

type MethodHandler = (args: never) => Promise<unknown>;

type HandlerMap = Partial<Record<ActionMethod, MethodHandler>>;

// 등록한 핸들러들의 인자 타입 (라우트의 Route.ActionArgs)
type HandlerArgs<Handlers extends HandlerMap> = {
  [Method in keyof Handlers]-?: Handlers[Method] extends (
    args: infer Args,
  ) => Promise<unknown>
    ? Args
    : never;
}[keyof Handlers] & { request: Request };

// 등록한 핸들러들이 돌려주는 값을 합친 타입
type HandlerResult<Handlers extends HandlerMap> = {
  [Method in keyof Handlers]-?: Handlers[Method] extends (
    args: never,
  ) => Promise<infer Result>
    ? Result
    : never;
}[keyof Handlers];

/**
 * action을 메서드별 핸들러로 나눈다.
 * 등록하지 않은 메서드는 405와 Allow 헤더로, 예상하지 못한 예외는 500 `{ error }`로 응답한다.
 *
 * @example
 * export const action = methodHandlers({
 *   PATCH: async ({ request, params }: Route.ActionArgs) => { ... },
 *   DELETE: async ({ params }: Route.ActionArgs) => { ... },
 * });
 */
export const methodHandlers = <Handlers extends HandlerMap>(
  handlers: Handlers,
) => {
  const allowed = Object.keys(handlers) as ActionMethod[];

  return handleApiError(
    async (
      args: HandlerArgs<Handlers>,
    ): Promise<HandlerResult<Handlers> | Response> => {
      const methodError = checkMethod(args.request, allowed);

      if (methodError) {
        return methodError;
      }

      const handler = handlers[args.request.method as ActionMethod] as (
        args: HandlerArgs<Handlers>,
      ) => Promise<HandlerResult<Handlers>>;

      return handler(args);
    },
  );
};
