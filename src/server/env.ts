// Server-only configuration, read from .env (see .env.example).
//
// Import this only from API routes (src/app/**/*+api.ts) and other files in
// src/server. Importing it from a screen or component would bundle these
// values into the app.

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`${name} is not set. Copy .env.example to .env and fill it in.`);
  }
  return value;
}

// Getters read process.env when used, not at import time, so a missing
// variable fails the request that needs it rather than every route.
export const serverEnv = {
  get mongodbUri() {
    const uri = required('MONGODB_URI');
    if (/<[^>]+>/.test(uri)) {
      throw new Error('MONGODB_URI still contains <placeholders>. Paste your Atlas connection string into .env.');
    }
    return uri;
  },

  get mongodbDbName() {
    return process.env.MONGODB_DB_NAME?.trim() || 'social-poo';
  },

  get jwtSecret() {
    const secret = required('JWT_SECRET');
    if (secret.length < 32) {
      throw new Error('JWT_SECRET must be at least 32 characters.');
    }
    return secret;
  },

  get jwtExpiresIn() {
    return process.env.JWT_EXPIRES_IN?.trim() || '7d';
  },
};
