// Form checks shared by the app and the API routes. The app runs them before
// sending, for instant feedback; the server runs them again, because it
// can't trust what it receives.

import {
  BIO_MAX_LENGTH,
  DISPLAY_NAME_MAX_LENGTH,
  EMAIL_PATTERN,
  PASSWORD_MAX_LENGTH,
  PASSWORD_MIN_LENGTH,
  POST_MAX_LENGTH,
  USERNAME_MAX_LENGTH,
  USERNAME_MIN_LENGTH,
  USERNAME_PATTERN,
} from '@/constants/limits';
import type { RegisterRequest, UpdateProfileRequest } from '@/types/api';

export type FieldErrors<Field extends string> = Partial<Record<Field, string>>;

/** What's wrong with a post's text, or null if it can be posted. */
export function postTextError(text: string): string | null {
  const trimmed = text.trim();
  if (!trimmed) return 'Write something before posting';
  if (trimmed.length > POST_MAX_LENGTH) return `Posts can be at most ${POST_MAX_LENGTH} characters`;
  return null;
}

function displayNameError(displayName: string): string | null {
  const trimmed = displayName.trim();
  if (!trimmed) return 'Enter your name';
  if (trimmed.length > DISPLAY_NAME_MAX_LENGTH) return `Name can be at most ${DISPLAY_NAME_MAX_LENGTH} characters`;
  return null;
}

export function profileErrors(input: UpdateProfileRequest): FieldErrors<keyof UpdateProfileRequest> {
  const errors: FieldErrors<keyof UpdateProfileRequest> = {};
  const name = displayNameError(input.displayName);
  if (name) errors.displayName = name;
  if (input.bio.trim().length > BIO_MAX_LENGTH) errors.bio = `Bio can be at most ${BIO_MAX_LENGTH} characters`;
  return errors;
}

/** What's wrong with a new password, or null if it's fine. */
export function passwordError(password: string): string | null {
  if (password.length < PASSWORD_MIN_LENGTH) {
    return `Password must be at least ${PASSWORD_MIN_LENGTH} characters`;
  }
  // Measured in bytes: an emoji takes up to 4 of the 72.
  if (new TextEncoder().encode(password).length > PASSWORD_MAX_LENGTH) {
    return 'Password is too long';
  }
  return null;
}

export function registrationErrors(input: RegisterRequest): FieldErrors<keyof RegisterRequest> {
  const errors: FieldErrors<keyof RegisterRequest> = {};

  const displayName = displayNameError(input.displayName);
  if (displayName) errors.displayName = displayName;

  const username = input.username.trim().toLowerCase();
  if (!username) errors.username = 'Choose a username';
  else if (username.length < USERNAME_MIN_LENGTH) {
    errors.username = `Username must be at least ${USERNAME_MIN_LENGTH} characters`;
  } else if (username.length > USERNAME_MAX_LENGTH) {
    errors.username = `Username can be at most ${USERNAME_MAX_LENGTH} characters`;
  } else if (!USERNAME_PATTERN.test(username)) {
    errors.username = 'Username can only contain letters, numbers and underscores';
  }

  const email = input.email.trim();
  if (!email) errors.email = 'Enter your email';
  else if (!EMAIL_PATTERN.test(email)) errors.email = 'Enter a valid email address';

  const password = passwordError(input.password);
  if (password) errors.password = password;

  return errors;
}
