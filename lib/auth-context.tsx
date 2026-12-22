'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { User } from '@supabase/supabase-js';
import { createClient } from './supabase/client';

interface AuthContextType {
  user: User | null;
  profile: Record<string, any> | null;
  loading: boolean;
  /** True once the initial local-session check (and profile fetch, if any) has finished. */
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

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Record<string, any> | null>(null);
  const [loading, setLoading] = useState(false);
  const [initialized, setInitialized] = useState(false);
  const userIdRef = useRef<string | null>(null);

  useEffect(() => {
    // Skip remote auth fetch entirely when no Supabase session cookie/storage exists
    const hasLocalSession =
      typeof document !== 'undefined' &&
      (document.cookie.includes('sb-') || Object.keys(localStorage).some((k) => k.startsWith('sb-')));

    if (!hasLocalSession) {
      setInitialized(true);
      return;
    }

    const supabase = createClient();
    let active = true;

    const loadProfile = async (userId: string) => {
      const { data: profileData } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .maybeSingle();
      if (active) setProfile(profileData ?? null);
    };

    const fetchSession = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (!active) return;
        setUser(session?.user ?? null);
        userIdRef.current = session?.user?.id ?? null;
        if (session?.user) {
          await loadProfile(session.user.id);
        }
      } catch {
        // Ignore network errors so guest mode stays instant
      } finally {
        if (active) {
          setLoading(false);
          setInitialized(true);
        }
      }
    };

    fetchSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!active) return;
      setUser(session?.user ?? null);
      userIdRef.current = session?.user?.id ?? null;
      if (session?.user) {
        try {
          await loadProfile(session.user.id);
        } catch {
          // Keep whatever profile we already had
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
      setInitialized(true);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const refreshProfile = useCallback(async () => {
    const userId = userIdRef.current;
    if (!userId) return;
    try {
      const supabase = createClient();
      const { data: profileData } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .maybeSingle();
      setProfile(profileData ?? null);
    } catch {
      // Keep the existing profile on network errors
    }
  }, []);

  const signOut = async () => {
    const supabase = createClient();
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, initialized, refreshProfile, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
