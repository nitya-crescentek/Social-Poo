import { type HydratedDocumentFromSchema, type InferSchemaType, Schema, model, models } from 'mongoose';

import {
  BIO_MAX_LENGTH,
  DISPLAY_NAME_MAX_LENGTH,
  EMAIL_MAX_LENGTH,
  EMAIL_PATTERN,
  USERNAME_MAX_LENGTH,
  USERNAME_MIN_LENGTH,
  USERNAME_PATTERN,
} from '@/constants/limits';
import type { PublicUser, SessionUser } from '@/types/api';

const userSchema = new Schema(
  {
    // The @handle. Stored lowercase, so "Nitya" and "nitya" can't both register.
    username: {
      type: String,
      required: [true, 'Username is required'],
      unique: true,
      trim: true,
      lowercase: true,
      minlength: [USERNAME_MIN_LENGTH, `Username must be at least ${USERNAME_MIN_LENGTH} characters`],
      maxlength: [USERNAME_MAX_LENGTH, `Username can be at most ${USERNAME_MAX_LENGTH} characters`],
      match: [USERNAME_PATTERN, 'Username can only contain letters, numbers and underscores'],
    },
    // Used to log in. Never shown on public profiles.
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: [EMAIL_MAX_LENGTH, 'Email is too long'],
      match: [EMAIL_PATTERN, 'Enter a valid email address'],
    },
    // A bcrypt hash, never the password itself. Left out of query results
    // unless a query asks for it with .select('+passwordHash').
    passwordHash: {
      type: String,
      required: true,
      select: false,
    },
    // The name shown above the @handle. Any characters, including spaces and emoji.
    displayName: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      maxlength: [DISPLAY_NAME_MAX_LENGTH, `Name can be at most ${DISPLAY_NAME_MAX_LENGTH} characters`],
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [BIO_MAX_LENGTH, `Bio can be at most ${BIO_MAX_LENGTH} characters`],
      default: '',
    },
  },
  {
    // createdAt is the "Joined" date on a profile.
    timestamps: true,
    toJSON: {
      virtuals: true, // adds `id` as a string
      versionKey: false,
      transform(_doc, ret: Record<string, unknown>) {
        delete ret._id;
        delete ret.email;
        delete ret.passwordHash;
        return ret;
      },
    },
  },
);

export type User = InferSchemaType<typeof userSchema>;
export type UserDocument = HydratedDocumentFromSchema<typeof userSchema>;

const compileUserModel = () => model('User', userSchema);

// Reuse the compiled model when the dev server reloads this file.
export const UserModel =
  (models.User as ReturnType<typeof compileUserModel> | undefined) ?? compileUserModel();

/** The profile anyone can see. */
export function toPublicUser(user: UserDocument): PublicUser {
  return {
    id: user._id.toString(),
    username: user.username,
    displayName: user.displayName,
    bio: user.bio ?? '',
    createdAt: user.createdAt.toISOString(),
  };
}

/** The account as its owner sees it, including private details like email. */
export function toSessionUser(user: UserDocument): SessionUser {
  return { ...toPublicUser(user), email: user.email };
}
