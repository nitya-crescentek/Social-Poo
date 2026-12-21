import { connectToDatabase } from '@/server/db';
import { errorResponse, errorToResponse } from '@/server/http';
import { PostModel, toPostView } from '@/server/models/post';
import { toPublicUser, UserModel } from '@/server/models/user';
import { decodeCursor, encodeCursor, olderThan, PAGE_SIZE } from '@/server/pagination';
import type { PostPage } from '@/types/api';

// GET /api/users/:username/posts?cursor=<nextCursor>
// → 200 { posts, nextCursor }: that user's posts, newest first, PAGE_SIZE at a time.
export async function GET(request: Request, { username }: Record<string, string>) {
  const cursorParam = new URL(request.url).searchParams.get('cursor');
  const cursor = decodeCursor(cursorParam);
  if (cursorParam && !cursor) return errorResponse(400, 'That page cursor is not valid.');

  try {
    await connectToDatabase();
    const author = await UserModel.findOne({ username: String(username).toLowerCase() });
    if (!author) return errorResponse(404, 'No account has that username.');

    // One extra tells us whether there's another page after this one.
    const found = await PostModel.find({ author: author._id, ...(cursor && olderThan(cursor)) })
      .sort({ createdAt: -1, _id: -1 })
      .limit(PAGE_SIZE + 1);
    const page = found.slice(0, PAGE_SIZE);
    const last = page.at(-1);

    const authorView = toPublicUser(author);
    const response: PostPage = {
      posts: page.map((post) => toPostView(post, authorView)),
      nextCursor: found.length > PAGE_SIZE && last ? encodeCursor(last) : null,
    };
    return Response.json(response);
  } catch (error) {
    return errorToResponse(error, 'api/users/[username]/posts');
  }
}
