// Validation rules shared by the app (form checks, character counters) and the
// server models (src/server/models), so the two can never disagree.
// Safe to import anywhere: it contains no secrets and no server-only code.

export const USERNAME_MIN_LENGTH = 3;
export const USERNAME_MAX_LENGTH = 20;
/** Lowercase letters, digits and underscores. Usernames are stored lowercase. */
export const USERNAME_PATTERN = /^[a-z0-9_]+$/;

export const DISPLAY_NAME_MAX_LENGTH = 50;
export const BIO_MAX_LENGTH = 160;

export const EMAIL_MAX_LENGTH = 254;
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const PASSWORD_MIN_LENGTH = 8;
/** bcrypt ignores everything past 72 bytes, so longer passwords are refused rather than silently cut short. */
export const PASSWORD_MAX_LENGTH = 72;

export const POST_MAX_LENGTH = 280;
