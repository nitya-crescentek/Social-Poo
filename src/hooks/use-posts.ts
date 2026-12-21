import { useCallback, useEffect, useRef, useState } from 'react';

import { ApiError, apiRequest, type ApiPath } from '@/lib/api';
import { onPostCreated } from '@/lib/post-events';
import type { PostPage, PostView } from '@/types/api';

type State = {
  posts: PostView[];
  nextCursor: string | null;
  /** loading: first load, nothing to show yet. error: the first load failed. */
  status: 'loading' | 'ready' | 'error';
  error: string | null;
};

function withCursor(path: ApiPath, cursor: string | null): ApiPath {
  return cursor ? `${path}?cursor=${encodeURIComponent(cursor)}` : path;
}

function messageOf(error: unknown): string {
  return error instanceof ApiError ? error.message : "Couldn't load posts. Try again.";
}

/** Everyone's posts, newest first: the Feed tab. */
export function useFeed() {
  return usePostList('/api/posts');
}

/** One user's posts, newest first: their profile. */
export function useUserPosts(username: string) {
  return usePostList(`/api/users/${encodeURIComponent(username)}/posts`, username);
}

/**
 * A newest-first list of posts from `path`, a page at a time. A post written
 * on the compose screen is put at the top as soon as it is saved (only posts
 * by `author`, when given); pull to refresh fetches everything again.
 */
function usePostList(path: ApiPath, author?: string) {
  const [state, setState] = useState<State>({ posts: [], nextCursor: null, status: 'loading', error: null });
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  // Bumped by every reload. An answer that arrives after a newer reload
  // started is dropped, so a slow old page can't overwrite fresh posts.
  const generation = useRef(0);

  const reload = useCallback(
    async ({ showSpinner = false } = {}) => {
      const current = ++generation.current;
      if (showSpinner) setRefreshing(true);
      try {
        const page = await apiRequest<PostPage>(path);
        if (current !== generation.current) return;
        setState({ posts: page.posts, nextCursor: page.nextCursor, status: 'ready', error: null });
      } catch (error) {
        if (current !== generation.current) return;
        // Keep showing posts already on screen; only an empty list shows the error.
        setState((s) => ({ ...s, status: s.posts.length > 0 ? 'ready' : 'error', error: messageOf(error) }));
      } finally {
        if (current === generation.current) setRefreshing(false);
      }
    },
    [path],
  );

  // Loads on mount rather than on screen focus: after logging out and in as
  // someone else the profile can mount without ever being told it has focus.
  useEffect(() => {
    reload();
  }, [reload]);

  useEffect(
    () =>
      onPostCreated((post) => {
        if (author !== undefined && post.author.username !== author) return;
        // Older pages are fetched by cursor, so adding at the top keeps them valid.
        setState((s) => ({ ...s, posts: [post, ...s.posts.filter((p) => p.id !== post.id)] }));
      }),
    [author],
  );

  async function loadMore() {
    if (loadingMore || !state.nextCursor) return;
    const current = generation.current;
    setLoadingMore(true);
    try {
      const page = await apiRequest<PostPage>(withCursor(path, state.nextCursor));
      if (current !== generation.current) return;
      setState((s) => ({ ...s, posts: [...s.posts, ...page.posts], nextCursor: page.nextCursor }));
    } catch {
      // Scrolling to the end again retries.
    } finally {
      setLoadingMore(false);
    }
  }

  return {
    ...state,
    refreshing,
    loadingMore,
    refresh: () => reload({ showSpinner: true }),
    retry: () => {
      setState((s) => ({ ...s, status: 'loading', error: null }));
      reload();
    },
    loadMore,
  };
}
