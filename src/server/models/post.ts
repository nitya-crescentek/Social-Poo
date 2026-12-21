import { type HydratedDocumentFromSchema, type InferSchemaType, Schema, model, models } from 'mongoose';

import { POST_MAX_LENGTH } from '@/constants/limits';
import type { PostView, PublicUser } from '@/types/api';

const postSchema = new Schema(
  {
    author: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    text: {
      type: String,
      required: [true, "Post can't be empty"],
      trim: true,
      maxlength: [POST_MAX_LENGTH, `Posts can be at most ${POST_MAX_LENGTH} characters`],
    },
  },
  {
    // Posts can't be edited, so there's no updatedAt.
    timestamps: { createdAt: true, updatedAt: false },
    toJSON: {
      virtuals: true, // adds `id` as a string
      versionKey: false,
      transform(_doc, ret: Record<string, unknown>) {
        delete ret._id;
        return ret;
      },
    },
  },
);

// Both feeds sort newest first. _id breaks ties between posts created in the
// same millisecond, so paging with "older than this post" never skips or repeats one.
postSchema.index({ createdAt: -1, _id: -1 }); // home feed: everyone's posts
postSchema.index({ author: 1, createdAt: -1, _id: -1 }); // profile: one user's posts

export type Post = InferSchemaType<typeof postSchema>;
export type PostDocument = HydratedDocumentFromSchema<typeof postSchema>;

const compilePostModel = () => model('Post', postSchema);

// Reuse the compiled model when the dev server reloads this file.
export const PostModel =
  (models.Post as ReturnType<typeof compilePostModel> | undefined) ?? compilePostModel();

/** A post as the API sends it, with its author's public profile. */
export function toPostView(post: PostDocument, author: PublicUser): PostView {
  return {
    id: post._id.toString(),
    text: post.text,
    createdAt: post.createdAt.toISOString(),
    author,
  };
}
