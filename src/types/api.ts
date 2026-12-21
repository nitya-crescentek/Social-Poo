// What the API routes send and receive. Shared by the app and the server.

/** What anyone can see about a user. */
export type PublicUser = {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  /** ISO date the account was created. */
  createdAt: string;
};

/** The logged-in user's own account: their public profile plus private details. */
export type SessionUser = PublicUser & {
  email: string;
};

export type RegisterRequest = {
  displayName: string;
  username: string;
  email: string;
  password: string;
};

export type LoginRequest = {
  /** An email address or a username, with or without the leading @. */
  identifier: string;
  password: string;
};

export type AuthResponse = {
  token: string;
  user: SessionUser;
};

/** Returned by GET /api/auth/me and PATCH /api/users/me. */
export type MeResponse = {
  user: SessionUser;
};

export type UpdateProfileRequest = {
  displayName: string;
  bio: string;
};

export type PostView = {
  id: string;
  text: string;
  /** ISO date the post was created. */
  createdAt: string;
  author: PublicUser;
};

/** One page of a newest-first list of posts. */
export type PostPage = {
  posts: PostView[];
  /** Pass back as ?cursor= to get the next (older) page. Null on the last page. */
  nextCursor: string | null;
};

export type CreatePostRequest = {
  text: string;
};

export type CreatePostResponse = {
  post: PostView;
};

/** The body of every error response. `fields` maps a form field to what's wrong with it. */
export type ApiErrorBody = {
  error: string;
  fields?: Record<string, string>;
};
