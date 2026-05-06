import { useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/stores/authStore';
import { queryClient } from '@/lib/queryClient';

export function useAuth() {
  const { user, isAuthenticated, isLoading, setUser, setLoading, logout } = useAuthStore();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session?.user) {
        fetchProfile(session.user.id);
      } else {
        setLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        fetchProfile(session.user.id);
      } else {
        logout();
        queryClient.clear();
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  async function fetchProfile(userId: string) {
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    setUser(data ?? null);
    setLoading(false);
  }

  async function signIn(email: string, password: string) {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  }

  async function signUp(email: string, password: string, username: string, fullName: string) {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { username, full_name: fullName },
      },
    });
    if (error) throw error;
    if (data.user) {
      // The DB trigger creates the profile automatically using metadata.
      // We upsert here as a fallback in case the trigger hasn't fired yet.
      await supabase.from('profiles').upsert({
        id: data.user.id,
        username,
        full_name: fullName,
        bio: '',
        avatar_url: '',
        website: '',
        gender: '',
        phone: '',
        is_private: false,
        is_verified: false,
      }, { onConflict: 'id' });
    }
  }

  async function signOut() {
    await supabase.auth.signOut();
  }

  async function refreshUser() {
    if (!user) return;
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();
    if (data) setUser(data);
  }

  return { user, isAuthenticated, isLoading, signIn, signUp, signOut, refreshUser };
}
