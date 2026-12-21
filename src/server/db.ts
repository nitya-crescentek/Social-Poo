// The MongoDB driver's types build on Node's (tls, net). TypeScript 6 no longer
// loads @types/node by itself, so ask for it here, in server-only code.
/// <reference types="node" />
import mongoose from 'mongoose';

import { serverEnv } from './env';

// Expo bundles each API route separately, so each route has its own copy of
// mongoose and of this module. The cache must belong to that copy: sharing one
// connection through globalThis would hand a route a connection made by a
// different mongoose, leaving its own unconnected and every query waiting forever.
let connection: Promise<typeof mongoose> | null = null;

/** Connects once and reuses the connection. Await it at the top of every API route that touches the database. */
export async function connectToDatabase(): Promise<typeof mongoose> {
  connection ??= mongoose
    .connect(serverEnv.mongodbUri, {
      dbName: serverEnv.mongodbDbName,
      serverSelectionTimeoutMS: 10_000,
      // Every route keeps its own pool, so keep each one small.
      maxPoolSize: 10,
    })
    .catch((error: unknown) => {
      // Forget the failed attempt so the next request retries.
      connection = null;
      throw error;
    });
  return connection;
}
