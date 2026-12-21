import type { PostView } from '@/types/api';

type Listener = (post: PostView) => void;

const listeners = new Set<Listener>();

/**
 * Calls `listener` with each post the user writes on this device.
 * Returns a function that stops listening, so it can be returned from an effect.
 */
export function onPostCreated(listener: Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Tells every list on screen about a post that was just saved. */
export function postCreated(post: PostView) {
  for (const listener of listeners) listener(post);
}
