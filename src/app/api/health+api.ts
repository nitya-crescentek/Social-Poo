import { connectToDatabase } from '@/server/db';

// GET /api/health: confirms the server can reach MongoDB Atlas.
export async function GET() {
  try {
    const mongoose = await connectToDatabase();
    await mongoose.connection.db?.admin().ping();
    return Response.json({ ok: true, database: mongoose.connection.name });
  } catch (error) {
    console.error('[api/health] database check failed:', error);
    // Show the reason only in development: driver errors can name hosts.
    const detail =
      process.env.NODE_ENV === 'production' || !(error instanceof Error) ? undefined : error.message;
    return Response.json({ ok: false, error: 'Database unavailable', detail }, { status: 503 });
  }
}
