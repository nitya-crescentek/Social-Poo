// Validation rules shared by the app (form checks, character counters) and the
// server models (src/server/models), so the two can never disagree.
// Safe to import anywhere: it contains no secrets and no server-only code.

export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 20;
/** Lowercase letters, digits and underscores. Usernames are stored lowercase. */
export const USERNAME_PATTERN = /^[a-z0-9_]+$/;

export const DISPLAY_NAME_MAX_LENGTH = 50;
export const BIO_MAX_LENGTH = 160;

export const POST_MAX_LENGTH = 280;
