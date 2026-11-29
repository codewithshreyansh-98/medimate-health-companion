import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { User } from '@supabase/supabase-js';
import { useQueryClient } from '@tanstack/react-query';
import { useNavigate, useRouter } from '@tanstack/react-router';
import { useServerFn } from '@tanstack/react-start';
import { syncMyRegistration } from './registration.functions';
import { supabase } from '@/integrations/supabase/client';

const AuthContext = createContext<{ user: User | null; loading: boolean; signOut: () => Promise<void> }>({ user: null, loading: true, signOut: async () => {} });
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const navigate = useNavigate();
  const queries = useQueryClient();
  const syncRegistration=useServerFn(syncMyRegistration);
  useEffect(() => { if(user) void syncRegistration().catch(() => {}); },[user?.id,syncRegistration]);
  useEffect(() => {
    let active = true;
    // Subscribe first so an OAuth callback cannot race initial hydration.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (active) { setUser(session?.user ?? null); setLoading(false); }
      if (!['SIGNED_IN','SIGNED_OUT','USER_UPDATED'].includes(event)) return;
      if (event === 'SIGNED_OUT') { void queries.cancelQueries(); queries.clear(); }
      // Run outside the auth callback to avoid lock re-entry.
      setTimeout(() => { if (active) { void router.invalidate(); if (event !== 'SIGNED_OUT') void queries.invalidateQueries(); } }, 0);
    });
    void supabase.auth.getUser().then(({ data }) => { if (active) { setUser(data.user); setLoading(false); } });
    return () => { active = false; subscription.unsubscribe(); };
  }, [router, queries]);
  async function signOut() {
    await queries.cancelQueries(); queries.clear();
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    await navigate({ to: '/auth', replace: true });
  }
  return <AuthContext.Provider value={{ user, loading, signOut }}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);