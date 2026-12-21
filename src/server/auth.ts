import { compare, hash } from 'bcryptjs';
import { jwtVerify, SignJWT } from 'jose';
import { isValidObjectId } from 'mongoose';

import { connectToDatabase } from './db';
import { serverEnv } from './env';
import { UserModel, type UserDocument } from './models/user';

// Each extra round doubles the time to hash. 12 takes a few hundred
// milliseconds: barely noticeable at login, slow for anyone guessing passwords.
const BCRYPT_ROUNDS = 12;

export function hashPassword(password: string): Promise<string> {
  return hash(password, BCRYPT_ROUNDS);
}

export function verifyPassword(password: string, passwordHash: string): Promise<boolean> {
  return compare(password, passwordHash);
}

// A login for a username that doesn't exist should take as long as a wrong
// password, so response times don't reveal which accounts exist.
let dummyHash: Promise<string> | undefined;
export async function spendPasswordCheckTime(password: string): Promise<void> {
  dummyHash ??= hash('not-a-real-password', BCRYPT_ROUNDS);
  await compare(password, await dummyHash);
}

function signingKey(): Uint8Array {
  return new TextEncoder().encode(serverEnv.jwtSecret);
}

/** A signed login token for this user, valid for JWT_EXPIRES_IN. */
export function createToken(userId: string): Promise<string> {
  return new SignJWT()
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(userId)
    .setIssuedAt()
    .setExpirationTime(serverEnv.jwtExpiresIn)
    .sign(signingKey());
}

/** The user id inside a token if it's genuine and unexpired, otherwise null. */
async function userIdFromToken(token: string): Promise<string | null> {
  const key = signingKey(); // outside the try: a missing secret is a server error, not a bad token
  try {
    const { payload } = await jwtVerify(token, key, { algorithms: ['HS256'] });
    return typeof payload.sub === 'string' ? payload.sub : null;
  } catch {
    return null;
  }
}

/** The logged-in user behind a request's `Authorization: Bearer <token>` header, or null. */
export async function getRequestUser(request: Request): Promise<UserDocument | null> {
  const match = /^Bearer\s+(\S+)$/i.exec(request.headers.get('authorization') ?? '');
  if (!match) return null;

  const userId = await userIdFromToken(match[1]);
  if (!userId || !isValidObjectId(userId)) return null;

  await connectToDatabase();
  return UserModel.findById(userId);
}
