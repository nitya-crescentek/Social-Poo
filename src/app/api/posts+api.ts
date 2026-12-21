import { postTextError } from '@/lib/validation';
import { getRequestUser } from '@/server/auth';
import { connectToDatabase } from '@/server/db';
import { errorResponse, errorToResponse, readJsonObject, stringField } from '@/server/http';
import { PostModel, toPostView } from '@/server/models/post';
import { toPublicUser, UserModel } from '@/server/models/user';
import { decodeCursor, encodeCursor, olderThan, PAGE_SIZE } from '@/server/pagination';
import type { CreatePostResponse, PostPage } from '@/types/api';

// GET /api/posts?cursor=<nextCursor>
// → 200 { posts, nextCursor }: everyone's posts, newest first, PAGE_SIZE at a time. The Feed tab.
export async function GET(request: Request) {
  const cursorParam = new URL(request.url).searchParams.get('cursor');
  const cursor = decodeCursor(cursorParam);
  if (cursorParam && !cursor) return errorResponse(400, 'That page cursor is not valid.');

  try {
    await connectToDatabase();

    // One extra tells us whether there's another page after this one.
    const found = await PostModel.find({ ...(cursor && olderThan(cursor)) })
      .sort({ createdAt: -1, _id: -1 })
      .limit(PAGE_SIZE + 1);
    const page = found.slice(0, PAGE_SIZE);
    const last = page.at(-1);

    // Look up each author once, however many of their posts are on the page.
    const authorIds = [...new Set(page.map((post) => post.author.toString()))];
    const authors = await UserModel.find({ _id: { $in: authorIds } });
    const authorById = new Map(authors.map((author) => [author._id.toString(), toPublicUser(author)]));

    const response: PostPage = {
      // A post whose author no longer exists is left out rather than shown without a name.
      posts: page.flatMap((post) => {
        const author = authorById.get(post.author.toString());
        return author ? [toPostView(post, author)] : [];
      }),
      // Taken from the page as found, so leaving a post out never skips the ones after it.
      nextCursor: found.length > PAGE_SIZE && last ? encodeCursor(last) : null,
    };
    return Response.json(response);
  } catch (error) {
    return errorToResponse(error, 'api/posts');
  }
}

// POST /api/posts   (logged in)
// { text } → 201 { post }
export async function POST(request: Request) {
  try {
    const user = await getRequestUser(request);
    if (!user) return errorResponse(401, 'Your login has expired. Log in again.');

    const body = await readJsonObject(request);
    if (!body) return errorResponse(400, 'Send the post as a JSON object.');

    const text = stringField(body, 'text');
    const problem = postTextError(text);
    if (problem) return errorResponse(400, problem, { text: problem });

    const post = await PostModel.create({ author: user._id, text });
    const response: CreatePostResponse = { post: toPostView(post, toPublicUser(user)) };
    return Response.json(response, { status: 201 });
  } catch (error) {
    return errorToResponse(error, 'api/posts');
  }
}
