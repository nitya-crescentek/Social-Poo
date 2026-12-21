import { postTextError } from '@/lib/validation';
import { getRequestUser } from '@/server/auth';
import { errorResponse, errorToResponse, readJsonObject, stringField } from '@/server/http';
import { PostModel, toPostView } from '@/server/models/post';
import { toPublicUser } from '@/server/models/user';
import type { CreatePostResponse } from '@/types/api';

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
