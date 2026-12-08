import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, loadToken, saveToken } from './api';

type User = { id: string; email: string; name: string; isPro: boolean };
type Ctx = {
  user: User | null;
  ready: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (d: { email: string; password: string; name: string; isPro?: boolean }) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthCtx = createContext<Ctx>(null!);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      if (await loadToken()) {
        const r = await api<{ user: User }>('/api/auth/me').catch(() => null);
        if (r) setUser(r.user);
        else await saveToken(null);
      }
      setReady(true);
    })();
  }, []);

  const finish = async (r: { user: User; token: string }) => { await saveToken(r.token); setUser(r.user); };
  const value: Ctx = {
    user, ready,
    login: async (email, password) => finish(await api('/api/auth/login', { body: { email, password } })),
    register: async (d) => finish(await api('/api/auth/register', { body: d })),
    logout: async () => { await saveToken(null); setUser(null); },
  };
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}
