import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/stores/authStore';
import type { PostWithProfile } from '@/types/database';

export function usePost(postId: string) {
  const { user } = useAuthStore();

  return useQuery({
    queryKey: ['post', postId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('posts')
        .select('*, profiles(*), post_likes!left(user_id), saved_posts!left(user_id)')
        .eq('id', postId)
        .single();

      if (error) throw error;

      const d = data as any;
      return {
        ...d,
        profiles: d.profiles,
        is_liked: (d.post_likes ?? []).some((l: any) => l.user_id === user?.id),
        is_saved: (d.saved_posts ?? []).some((s: any) => s.user_id === user?.id),
      } as PostWithProfile;
    },
    enabled: !!postId,
  });
}

export function useToggleSave(postId: string) {
  const { user } = useAuthStore();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async (save: boolean) => {
      if (!user) throw new Error('Not authenticated');
      if (save) {
        await supabase.from('saved_posts').insert({ user_id: user.id, post_id: postId });
      } else {
        await supabase.from('saved_posts').delete().match({ user_id: user.id, post_id: postId });
      }
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['post', postId] });
    },
  });
}

export function useDeletePost() {
  const qc = useQueryClient();
  const { user } = useAuthStore();

  return useMutation({
    mutationFn: async (postId: string) => {
      const { error } = await supabase.from('posts').delete().eq('id', postId);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['feed'] });
      qc.invalidateQueries({ queryKey: ['profile-posts', user?.id] });
    },
  });
}
