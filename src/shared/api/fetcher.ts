type ApiErrorResponse = {
  error?: string;
};

const request = async <T>(url: string, init?: RequestInit): Promise<T> => {
  const response = await fetch(url, init);

  if (response.status === 204) {
    return undefined as T;
  }

  if (!response.ok) {
    // 서버가 처리하지 못한 에러는 JSON이 아닌 텍스트로 올 수 있다
    const result: unknown = await response.json().catch(() => null);
    const errorMessage =
      typeof result === 'object' &&
      result !== null &&
      'error' in result &&
      typeof (result as ApiErrorResponse).error === 'string'
        ? (result as ApiErrorResponse).error
        : 'Request failed';

    throw new Error(errorMessage);
  }

  return (await response.json()) as T;
};

const requestWithBody = async <T>(
  method: 'POST' | 'PATCH' | 'PUT' | 'DELETE',
  url: string,
  body?: unknown,
  init?: RequestInit,
): Promise<T> => {
  const headers = new Headers(init?.headers);

  // FormData(파일 업로드)는 그대로 보낸다. Content-Type은 multipart boundary를 넣어야 해서 브라우저에 맡긴다.
  if (body instanceof FormData) {
    // 호출하는 쪽이 넘긴 값이 남아 있으면 boundary가 빠져서 서버가 파일을 읽지 못한다
    headers.delete('Content-Type');

    return request<T>(url, { ...init, method, headers, body });
  }

  if (body !== undefined) {
    headers.set('Content-Type', 'application/json');
  }

  return request<T>(url, {
    ...init,
    method,
    headers,
    ...(body !== undefined && { body: JSON.stringify(body) }),
  });
};

export const fetcher = {
  get: <T>(url: string, searchParams?: URLSearchParams, init?: RequestInit) => {
    const query = searchParams?.toString();
    const requestUrl = query ? `${url}?${query}` : url;

    return request<T>(requestUrl, { ...init, method: 'GET' });
  },

  post: <T>(url: string, body?: unknown, init?: RequestInit) =>
    requestWithBody<T>('POST', url, body, init),

  patch: <T>(url: string, body?: unknown, init?: RequestInit) =>
    requestWithBody<T>('PATCH', url, body, init),

  put: <T>(url: string, body?: unknown, init?: RequestInit) =>
    requestWithBody<T>('PUT', url, body, init),

  delete: <T>(url: string, body?: unknown, init?: RequestInit) =>
    requestWithBody<T>('DELETE', url, body, init),
};
