import { registrationErrors } from '@/lib/validation';
import { createToken, hashPassword } from '@/server/auth';
import { connectToDatabase } from '@/server/db';
import { errorResponse, errorToResponse, readJsonObject, stringField } from '@/server/http';
import { toSessionUser, UserModel } from '@/server/models/user';
import type { AuthResponse, RegisterRequest } from '@/types/api';

// POST /api/auth/register
// { displayName, username, email, password } → 201 { token, user }
export async function POST(request: Request) {
  const body = await readJsonObject(request);
  if (!body) return errorResponse(400, 'Send the account details as a JSON object.');

  const input: RegisterRequest = {
    displayName: stringField(body, 'displayName'),
    username: stringField(body, 'username').trim().replace(/^@/, ''),
    email: stringField(body, 'email'),
    password: stringField(body, 'password'),
  };

  // Report every problem at once, so the form can mark all the fields that need fixing.
  const fields = registrationErrors(input);
  if (Object.keys(fields).length > 0) {
    return errorResponse(400, 'Check the highlighted fields.', fields);
  }

  try {
    await connectToDatabase();
    const user = await UserModel.create({
      displayName: input.displayName,
      username: input.username,
      email: input.email,
      passwordHash: await hashPassword(input.password),
    });

    const response: AuthResponse = {
      token: await createToken(user._id.toString()),
      user: toSessionUser(user),
    };
    return Response.json(response, { status: 201 });
  } catch (error) {
    // Includes "username taken" and "email already used" (409), from the unique indexes.
    return errorToResponse(error, 'api/auth/register');
  }
}
