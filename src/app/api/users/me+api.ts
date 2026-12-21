import { profileErrors } from '@/lib/validation';
import { getRequestUser } from '@/server/auth';
import { errorResponse, errorToResponse, readJsonObject, stringField } from '@/server/http';
import { toSessionUser } from '@/server/models/user';
import type { MeResponse, UpdateProfileRequest } from '@/types/api';

// PATCH /api/users/me   (logged in)
// { displayName, bio } → 200 { user }
export async function PATCH(request: Request) {
  try {
    const user = await getRequestUser(request);
    if (!user) return errorResponse(401, 'Your login has expired. Log in again.');

    const body = await readJsonObject(request);
    if (!body) return errorResponse(400, 'Send the profile as a JSON object.');

    const input: UpdateProfileRequest = {
      displayName: stringField(body, 'displayName').trim(),
      bio: stringField(body, 'bio').trim(),
    };
    const fields = profileErrors(input);
    if (Object.keys(fields).length > 0) return errorResponse(400, 'Check the highlighted fields.', fields);

    user.displayName = input.displayName;
    user.bio = input.bio;
    await user.save();

    const response: MeResponse = { user: toSessionUser(user) };
    return Response.json(response);
  } catch (error) {
    return errorToResponse(error, 'api/users/me');
  }
}
