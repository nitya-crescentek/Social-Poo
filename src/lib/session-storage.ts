import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

import type { SessionUser } from '@/types/api';

/** A login saved on the device, so the app opens already logged in. */
export type StoredSession = {
  token: string;
  user: SessionUser;
};

const KEY = 'session';

// iOS and Android keep it in the Keychain / Keystore-encrypted storage.
// Browsers have no equivalent, so the web build uses localStorage.
const isWeb = Platform.OS === 'web';

export async function readStoredSession(): Promise<StoredSession | null> {
  const raw = isWeb ? webStorage()?.getItem(KEY) : await SecureStore.getItemAsync(KEY);
  if (!raw) return null;

  try {
    const value: unknown = JSON.parse(raw);
    return isStoredSession(value) ? value : null;
  } catch {
    return null;
  }
}

export async function writeStoredSession(session: StoredSession): Promise<void> {
  const raw = JSON.stringify(session);
  if (isWeb) webStorage()?.setItem(KEY, raw);
  else await SecureStore.setItemAsync(KEY, raw);
}

export async function clearStoredSession(): Promise<void> {
  if (isWeb) webStorage()?.removeItem(KEY);
  else await SecureStore.deleteItemAsync(KEY);
}

// localStorage doesn't exist while the web page is rendered on the server.
function webStorage(): Storage | null {
  return typeof localStorage === 'undefined' ? null : localStorage;
}

function isStoredSession(value: unknown): value is StoredSession {
  if (typeof value !== 'object' || value === null) return false;
  const { token, user } = value as Partial<StoredSession>;
  return typeof token === 'string' && typeof user?.id === 'string' && typeof user.username === 'string';
}
