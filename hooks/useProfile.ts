import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/stores/authStore';
import type { Profile } from '@/types/database';

export function useProfile(userId?: string) {
  const { user } = useAuthStore();
  const id = userId ?? user?.id;

  return useQuery({
    queryKey: ['profile', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', id!)
        .single();
      if (error) throw error;
      return data as Profile;
    },
    enabled: !!id,
  });
}

export function useProfileByUsername(username: string) {
  return useQuery({
    queryKey: ['profile-username', username],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('username', username)
        .single();
      if (error) throw error;
      return data as Profile;
    },
    enabled: !!username,
  });
}

export function useUpdateProfile() {
  const { user, setUser } = useAuthStore();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (updates: Partial<Profile>) => {
      if (!user) throw new Error('Not authenticated');
      const { data, error } = await supabase
        .from('profiles')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', user.id)
        .select()
        .single();
      if (error) throw error;
      return data as Profile;
    },
    onSuccess: (updated) => {
      setUser(updated);
      qc.invalidateQueries({ queryKey: ['profile', user?.id] });
    },
  });
}

export function useFollowStatus(targetUserId: string) {
  const { user } = useAuthStore();

  return useQuery({
    queryKey: ['follow-status', user?.id, targetUserId],
    queryFn: async () => {
      if (!user || user.id === targetUserId) return 'self' as const;
      const { data } = await supabase
        .from('follows')
        .select('status')
        .match({ follower_id: user.id, following_id: targetUserId })
        .single();
      if (!data) return 'not_following' as const;
      return data.status === 'accepted' ? 'following' as const : 'pending' as const;
    },
    enabled: !!user && !!targetUserId,
  });
}

export function useProfilePosts(userId: string) {
  return useQuery({
    queryKey: ['profile-posts', userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('posts')
        .select('*')
        .eq('user_id', userId)
        .eq('is_archived', false)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data;
    },
    enabled: !!userId,
  });
}
