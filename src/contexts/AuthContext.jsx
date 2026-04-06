import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabaseClient';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [membership, setMembership] = useState(null);
  const [organization, setOrganization] = useState(null);
  const [loading, setLoading] = useState(true);

  async function loadUserData(session) {
    if (!session?.user) {
      setUser(null);
      setMembership(null);
      setOrganization(null);
      setLoading(false);
      return;
    }

    setUser(session.user);

    const { data: members } = await supabase
      .from('organization_members')
      .select('*')
      .eq('user_id', session.user.id)
      .eq('status', 'active')
      .limit(1)
      .single();

    if (members) {
      setMembership(members);
      setOrganization({
        id: members.org_id,
        name: members.org_name,
        slug: members.org_slug,
        plan: members.org_plan,
      });
    }

    setLoading(false);
  }

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      loadUserData(session);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      loadUserData(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  async function signIn(email, password) {
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    return { data, error };
  }

  async function signOut() {
    await supabase.auth.signOut();
    setUser(null);
    setMembership(null);
    setOrganization(null);
  }

  const isOrgAdmin = membership?.role === 'org_admin';
  const isTeamLeader = membership?.role === 'team_leader';
  const isClient = membership?.role === 'client';
  const canEdit = isOrgAdmin || isTeamLeader;
  const orgId = membership?.org_id;

  return (
    <AuthContext.Provider value={{
      user, membership, organization, loading,
      signIn, signOut,
      isOrgAdmin, isTeamLeader, isClient, canEdit, orgId,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth must be used within AuthProvider');
  return context;
}
