
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

import {
  getCurrentUser,
  type AuthUser,
} from '@/lib/auth';
import {
  getToken,
  removeToken,
  saveToken,
} from '@/lib/session';

type AuthContextValue = {
  user: AuthUser | null;
  token: string | null;
  loading: boolean;
  signIn: (newToken: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async () => {
    const savedToken = await getToken();

    if (!savedToken) {
      setToken(null);
      setUser(null);
      return;
    }

    try {
      const currentUser = await getCurrentUser(savedToken);
      setToken(savedToken);
      setUser(currentUser);
    } catch {
      await removeToken();
      setToken(null);
      setUser(null);
    }
  }, []);

  useEffect(() => {
    let active = true;

    async function restoreSession() {
      try {
        const savedToken = await getToken();

        if (!savedToken) return;

        const currentUser = await getCurrentUser(savedToken);

        if (active) {
          setToken(savedToken);
          setUser(currentUser);
        }
      } catch {
        await removeToken();
      } finally {
        if (active) setLoading(false);
      }
    }

    void restoreSession();

    return () => {
      active = false;
    };
  }, []);

  const signIn = useCallback(async (newToken: string) => {
    await saveToken(newToken);

    try {
      const currentUser = await getCurrentUser(newToken);
      setToken(newToken);
      setUser(currentUser);
    } catch (error) {
      await removeToken();
      throw error;
    }
  }, []);

  const signOut = useCallback(async () => {
    await removeToken();
    setToken(null);
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, token, loading, signIn, signOut, refreshUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used inside AuthProvider.');
  }

  return context;
}
