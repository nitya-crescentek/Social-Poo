import { createContext, use, useEffect, useRef, useState, type ReactNode } from 'react';

import { ApiError, apiRequest } from '@/lib/api';
import {
  clearStoredSession,
  readStoredSession,
  writeStoredSession,
  type StoredSession,
} from '@/lib/session-storage';
import type { AuthResponse, LoginRequest, MeResponse, RegisterRequest } from '@/types/api';

export type Session = StoredSession;

type SessionContextValue = {
  /** The logged-in user and their token, or null when logged out. */
  session: Session | null;
  /** True only while the saved login is being read at launch. */
  isLoading: boolean;
  /** Throws an ApiError if the details are wrong or the server can't be reached. */
  logIn: (input: LoginRequest) => Promise<void>;
  /** Throws an ApiError, with `fields` set, if any detail is invalid or taken. */
  register: (input: RegisterRequest) => Promise<void>;
  logOut: () => Promise<void>;
};

const SessionContext = createContext<SessionContextValue | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<{ isLoading: boolean; session: Session | null }>({
    isLoading: true,
    session: null,
  });

  // Goes up on every log in and log out. The launch check below compares it
  // before acting, so its answer can't undo a log in or log out made while it
  // was waiting for the server (for example, saving the old login back after
  // the user logged out).
  const changes = useRef(0);

  useEffect(() => {
    let cancelled = false;

    async function restore() {
      const version = changes.current;
      const isStale = () => cancelled || changes.current !== version;

      const saved = await readStoredSession().catch(() => null);
      if (isStale()) return;

      // Open straight away with the saved login, without waiting for the network...
      setState({ isLoading: false, session: saved });
      if (!saved) return;

      // ...then check it with the server, and pick up any profile changes.
      try {
        const { user } = await apiRequest<MeResponse>('/api/auth/me', { token: saved.token });
        if (isStale()) return;
        const refreshed = { token: saved.token, user };
        setState({ isLoading: false, session: refreshed });
        await writeStoredSession(refreshed);
      } catch (error) {
        // Expired or revoked: log out. Offline or server down: keep the saved login.
        if (isStale() || !(error instanceof ApiError) || error.status !== 401) return;
        setState({ isLoading: false, session: null });
        await clearStoredSession();
      }
    }

    restore();
    return () => {
      cancelled = true;
    };
  }, []);

  async function start(session: Session) {
    changes.current += 1;
    setState({ isLoading: false, session });
    // If saving fails, the user stays logged in until the app is closed.
    await writeStoredSession(session).catch((error: unknown) => {
      console.warn('Could not save the login on this device:', error);
    });
  }

  const value: SessionContextValue = {
    session: state.session,
    isLoading: state.isLoading,
    async logIn(input) {
      await start(await apiRequest<AuthResponse>('/api/auth/login', { method: 'POST', body: input }));
    },
    async register(input) {
      await start(await apiRequest<AuthResponse>('/api/auth/register', { method: 'POST', body: input }));
    },
    async logOut() {
      changes.current += 1;
      setState({ isLoading: false, session: null });
      await clearStoredSession();
    },
  };

  return <SessionContext value={value}>{children}</SessionContext>;
}

export function useSession(): SessionContextValue {
  const value = use(SessionContext);
  if (!value) throw new Error('useSession must be used inside <SessionProvider>.');
  return value;
}
