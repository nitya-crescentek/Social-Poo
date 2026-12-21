import type { ApiErrorBody } from '@/types/api';

/** A failed API call. `status` is 0 when the server couldn't be reached at all. */
export class ApiError extends Error {
  readonly status: number;
  /** Problems with specific form fields, keyed by field name. */
  readonly fields: Record<string, string>;

  constructor(message: string, status: number, fields: Record<string, string> = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fields = fields;
  }
}

export type ApiPath = `/api/${string}`;

export type RequestOptions = {
  method?: 'GET' | 'POST' | 'PATCH' | 'DELETE';
  body?: unknown;
  /** The logged-in user's token, sent as `Authorization: Bearer <token>`. */
  token?: string;
};

/**
 * Calls one of this app's API routes (src/app/api) and returns the parsed JSON.
 *
 * Paths are relative. In development they go to the `npx expo start` server,
 * on every platform. A production iOS or Android build needs to know where
 * the server lives: set `origin` on the expo-router plugin in app.json.
 */
export async function apiRequest<T>(
  path: ApiPath,
  { method = 'GET', body, token }: RequestOptions = {},
): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  let response: Response;
  try {
    response = await fetch(path, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError("Can't reach the server. Check your connection and try again.", 0);
  }

  const data: unknown = await response.json().catch(() => null);
  if (!response.ok) {
    const { error, fields } = (data ?? {}) as Partial<ApiErrorBody>;
    throw new ApiError(
      error ?? `The server couldn't finish that request (${response.status}). Try again.`,
      response.status,
      fields,
    );
  }
  return data as T;
}
