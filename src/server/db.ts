// The MongoDB driver's types build on Node's (tls, net). TypeScript 6 no longer
// loads @types/node by itself, so ask for it here, in server-only code.
/// <reference types="node" />
import mongoose from 'mongoose';

import { serverEnv } from './env';

type MongooseCache = { promise: Promise<typeof mongoose> | null };

// The dev server re-runs API route modules on every edit. Keeping the pending
// connection on globalThis lets those reloads reuse one connection pool
// instead of opening a new one each time.
const globalWithCache = globalThis as typeof globalThis & { __mongoose?: MongooseCache };
const cache = (globalWithCache.__mongoose ??= { promise: null });

/** Connects once and reuses the connection. Await it at the top of every API route that touches the database. */
export async function connectToDatabase(): Promise<typeof mongoose> {
  cache.promise ??= mongoose
    .connect(serverEnv.mongodbUri, {
      dbName: serverEnv.mongodbDbName,
      serverSelectionTimeoutMS: 10_000,
    })
    .catch((error: unknown) => {
      // Forget the failed attempt so the next request retries.
      cache.promise = null;
      throw error;
    });
  return cache.promise;
}
