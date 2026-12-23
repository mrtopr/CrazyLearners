'use client';

import { createContext, useCallback, useContext, useEffect, useState } from 'react';

export interface AuthUser {
  id: string;
  email: string;
}

export interface AuthProfile {
  id: string;
  email: string;
  full_name: string | null;
  stream: string | null;
  class_grade: number | null;
  target_year: number | null;
  role: string;
  created_at: string;
  updated_at: string;
  [key: string]: unknown;
}

interface AuthContextType {
  user: AuthUser | null;
  profile: AuthProfile | null;
  loading: boolean;
  /** True once the initial session check (and profile fetch, if any) has finished. */
  initialized: boolean;
  refreshProfile: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: false,
  initialized: true,
  refreshProfile: async () => {},
  signOut: async () => {},
});

interface MeResponse {
  ok?: boolean;
  configured?: boolean;
  user?: AuthUser | null;
  profile?: AuthProfile | null;
}

async function fetchMe(): Promise<MeResponse | null> {
  try {
    const res = await fetch('/api/auth/me', { credentials: 'same-origin', cache: 'no-store' });
    if (res.status === 401) return { user: null, profile: null };
    if (!res.ok) return null;
    return (await res.json()) as MeResponse;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<AuthProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    let active = true;
    fetchMe()
      .then((me) => {
        if (!active) return;
        setUser(me?.user ?? null);
        setProfile(me?.profile ?? null);
      })
      .finally(() => {
        if (!active) return;
        setLoading(false);
        setInitialized(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const refreshProfile = useCallback(async () => {
    const me = await fetchMe();
    if (me) {
      setUser(me.user ?? null);
      setProfile(me.profile ?? null);
    }
  }, []);

  const signOut = useCallback(async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
    } catch {
      // Ignore network errors — clear local state regardless.
    }
    setUser(null);
    setProfile(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, profile, loading, initialized, refreshProfile, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
