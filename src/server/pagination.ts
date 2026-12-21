import { isValidObjectId, Types } from 'mongoose';

/** Posts per page in every newest-first list. */
export const PAGE_SIZE = 20;

/** A position in a newest-first list: "everything older than this post". */
export type Cursor = { createdAt: Date; id: Types.ObjectId };

// Paging by position rather than page number means posts added while someone
// scrolls don't shift the list and make them see a post twice.
export function encodeCursor(post: { createdAt: Date; _id: Types.ObjectId }): string {
  return `${post.createdAt.getTime()}_${post._id.toString()}`;
}

/** Null for a missing or malformed cursor. */
export function decodeCursor(value: string | null): Cursor | null {
  if (!value) return null;
  const [time, id] = value.split('_');
  const createdAt = new Date(Number(time));
  if (Number.isNaN(createdAt.getTime()) || !id || !isValidObjectId(id)) return null;
  return { createdAt, id: new Types.ObjectId(id) };
}

/** Query condition for the posts after `cursor`, matching the sort { createdAt: -1, _id: -1 }. */
export function olderThan(cursor: Cursor) {
  return {
    $or: [
      { createdAt: { $lt: cursor.createdAt } },
      // Same millisecond: fall back to the id, as the sort does.
      { createdAt: cursor.createdAt, _id: { $lt: cursor.id } },
    ],
  };
}
