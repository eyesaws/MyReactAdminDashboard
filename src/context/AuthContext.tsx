import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';

export type User = {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'user';
  bio?: string;
};

type AuthState = {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<{ needsConfirmation: boolean }>;
  logout: () => Promise<void>;
  updateProfile: (patch: Partial<User>) => Promise<void>;
};

const AuthContext = createContext<AuthState | undefined>(undefined);

// ---------------------------------------------------------------------------
// Helper: map a Supabase auth user → our app User type.
// All profile data lives in user_metadata — no separate DB table needed.
// ---------------------------------------------------------------------------
function buildUser(authUser: SupabaseUser): User {
  const meta = (authUser.user_metadata ?? {}) as Record<string, unknown>;
  return {
    id:    authUser.id,
    email: authUser.email ?? '',
    name:  (meta.name  as string) || (authUser.email ?? '').split('@')[0],
    role:  (meta.role  as 'admin' | 'user') || 'user',
    bio:   (meta.bio   as string) || '',
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser]       = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Restore session on first mount
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ? buildUser(session.user) : null);
      setLoading(false);
    });

    // Keep state in sync with login / logout / token-refresh events
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ? buildUser(session.user) : null);
        setLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  // ── Auth actions ───────────────────────────────────────────────────────────

  const login = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  };

  const register = async (
    name: string,
    email: string,
    password: string,
  ): Promise<{ needsConfirmation: boolean }> => {
    // Matching the existing UX hint: emails starting with "admin" get admin role
    const role: 'admin' | 'user' = email.toLowerCase().startsWith('admin')
      ? 'admin'
      : 'user';

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        // Store all profile fields in user_metadata at sign-up time.
        // No INSERT into a separate table required.
        data: { name, role, bio: '' },
      },
    });
    if (error) throw error;

    // session is null when Supabase requires email confirmation
    return { needsConfirmation: !data.session };
  };

  const updateProfile = async (patch: Partial<User>) => {
    if (!user) return;

    // Only forward fields that belong in user_metadata
    const metaPatch: Record<string, string> = {};
    if (patch.name !== undefined) metaPatch.name = patch.name;
    if (patch.bio  !== undefined) metaPatch.bio  = patch.bio;
    if (patch.role !== undefined) metaPatch.role = patch.role;

    const { data, error } = await supabase.auth.updateUser({ data: metaPatch });
    if (error) throw error;

    // Prefer the freshly-returned auth user; fall back to local merge
    setUser(data.user ? buildUser(data.user) : prev => prev ? { ...prev, ...patch } : null);
  };

  const logout = (): Promise<void> =>
    supabase.auth.signOut().then(() => undefined);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout, updateProfile }}>
      {!loading && children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};