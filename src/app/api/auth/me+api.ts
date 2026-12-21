import { getRequestUser } from '@/server/auth';
import { errorResponse, errorToResponse } from '@/server/http';
import { toSessionUser } from '@/server/models/user';
import type { MeResponse } from '@/types/api';

// GET /api/auth/me
// Authorization: Bearer <token> → 200 { user }, or 401 if the token is missing, expired or invalid.
// The app calls this on launch to check that a saved login still works.
export async function GET(request: Request) {
  try {
    const user = await getRequestUser(request);
    if (!user) return errorResponse(401, 'Your login has expired. Log in again.');

    const response: MeResponse = { user: toSessionUser(user) };
    return Response.json(response);
  } catch (error) {
    return errorToResponse(error, 'api/auth/me');
  }
}
