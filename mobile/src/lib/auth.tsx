import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { api, loadToken, saveToken } from './api';

export type User = {
  id: string; email: string; name: string; isPro: boolean;
  subscriptionStatus?: string; currentPeriodEnd?: string | null; cancelAtPeriodEnd?: boolean;
  company?: { name: string; siret: string; city: string } | null;
};
export type RegisterData =
  | { accountType: 'particulier'; email: string; password: string; name: string; phone?: string }
  | { accountType: 'pro'; email: string; password: string; name: string; company: Record<string, string> };
type Ctx = {
  user: User | null;
  ready: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (d: RegisterData) => Promise<void>;
  refresh: () => Promise<void>;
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

  const refresh = async () => { const r = await api<{ user: User }>('/api/auth/me').catch(() => null); if (r) setUser(r.user); };
  const finish = async (r: { user: User; token: string }) => { await saveToken(r.token); setUser(r.user); await refresh(); };
  const value: Ctx = {
    user, ready, refresh,
    login: async (email, password) => finish(await api('/api/auth/login', { body: { email, password } })),
    register: async (d) => finish(await api('/api/auth/register', { body: d })),
    logout: async () => { await saveToken(null); setUser(null); },
  };
  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}
