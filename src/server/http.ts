import mongoose from 'mongoose';

import type { ApiErrorBody } from '@/types/api';

export function errorResponse(status: number, error: string, fields?: Record<string, string>) {
  const body: ApiErrorBody = fields ? { error, fields } : { error };
  return Response.json(body, { status });
}

/** The request body if it's a JSON object, otherwise null (so the route can reply 400). */
export async function readJsonObject(request: Request): Promise<Record<string, unknown> | null> {
  try {
    const body: unknown = await request.json();
    return body !== null && typeof body === 'object' && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

/**
 * A field of the body as a string; anything that isn't a string counts as empty.
 * This also keeps query operators such as {"$gt": ""} out of database lookups.
 */
export function stringField(body: Record<string, unknown>, name: string): string {
  const value = body[name];
  return typeof value === 'string' ? value : '';
}

const TAKEN_MESSAGES: Record<string, string> = {
  username: 'That username is taken',
  email: 'An account with this email already exists',
};

/** Turns an error thrown while handling a request into the response to send. */
export function errorToResponse(error: unknown, route: string): Response {
  if (error instanceof mongoose.Error.ValidationError) {
    const fields = Object.fromEntries(
      Object.entries(error.errors).map(([path, fieldError]) => [path, fieldError.message]),
    );
    return errorResponse(400, 'Check the highlighted fields.', fields);
  }

  // A unique index refused the write: someone already has this username or email.
  if (isDuplicateKeyError(error)) {
    const field = Object.keys(error.keyValue ?? {})[0] ?? '';
    const message = TAKEN_MESSAGES[field] ?? 'That value is already in use';
    return errorResponse(409, message, field ? { [field]: message } : undefined);
  }

  console.error(`[${route}]`, error);
  return errorResponse(500, "The server couldn't finish that request. Try again in a moment.");
}

function isDuplicateKeyError(
  error: unknown,
): error is { code: 11000; keyValue?: Record<string, unknown> } {
  return typeof error === 'object' && error !== null && (error as { code?: unknown }).code === 11000;
}
