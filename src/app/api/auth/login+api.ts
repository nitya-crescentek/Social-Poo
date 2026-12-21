import { createToken, spendPasswordCheckTime, verifyPassword } from '@/server/auth';
import { connectToDatabase } from '@/server/db';
import { errorResponse, errorToResponse, readJsonObject, stringField } from '@/server/http';
import { toSessionUser, UserModel } from '@/server/models/user';
import type { AuthResponse } from '@/types/api';

// The same answer for an unknown account and a wrong password, so the
// login form can't be used to find out who has an account.
const WRONG_CREDENTIALS = "That email or username and password don't match an account.";

// POST /api/auth/login
// { identifier, password } → 200 { token, user }
// `identifier` is an email address or a username, with or without the @.
export async function POST(request: Request) {
  const body = await readJsonObject(request);
  if (!body) return errorResponse(400, 'Send your login details as a JSON object.');

  const identifier = stringField(body, 'identifier').trim().toLowerCase().replace(/^@/, '');
  const password = stringField(body, 'password');

  if (!identifier || !password) {
    return errorResponse(400, 'Enter your email or username and your password.', {
      ...(!identifier && { identifier: 'Enter your email or username' }),
      ...(!password && { password: 'Enter your password' }),
    });
  }

  try {
    await connectToDatabase();
    const query = identifier.includes('@') ? { email: identifier } : { username: identifier };
    const user = await UserModel.findOne(query).select('+passwordHash');

    if (!user) {
      await spendPasswordCheckTime(password);
      return errorResponse(401, WRONG_CREDENTIALS);
    }
    if (!(await verifyPassword(password, user.passwordHash))) {
      return errorResponse(401, WRONG_CREDENTIALS);
    }

    const response: AuthResponse = {
      token: await createToken(user._id.toString()),
      user: toSessionUser(user),
    };
    return Response.json(response);
  } catch (error) {
    return errorToResponse(error, 'api/auth/login');
  }
}
