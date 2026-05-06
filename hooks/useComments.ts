import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/stores/authStore';
import type { CommentWithProfile } from '@/types/database';

export function useComments(id: string, type: 'post' | 'reel' = 'post') {
  const { user } = useAuthStore();
  const field = type === 'reel' ? 'reel_id' : 'post_id';

  return useQuery({
    queryKey: ['comments', id, type],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('comments')
        .select('*, profiles(*), comment_likes(user_id)')
        .eq(field, id)
        .is('parent_id', null)
        .order('created_at', { ascending: true });

      if (error) throw error;

      return (data ?? []).map((c: any) => ({
        ...c,
        profiles: c.profiles,
        is_liked: (c.comment_likes ?? []).some((l: any) => l.user_id === user?.id),
      })) as CommentWithProfile[];
    },
    enabled: !!id,
  });
}

export function useAddComment() {
  const { user } = useAuthStore();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      text,
      type = 'post',
      parentId,
    }: {
      id: string;
      text: string;
      type?: 'post' | 'reel';
      parentId?: string;
    }) => {
      if (!user) throw new Error('Not authenticated');
      const { data, error } = await supabase
        .from('comments')
        .insert({
          user_id: user.id,
          post_id: type === 'reel' ? null : id,
          reel_id: type === 'reel' ? id : null,
          text,
          parent_id: parentId ?? null,
        })
        .select('*, profiles(*)')
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: (_data, { id, type = 'post' }) => {
      qc.invalidateQueries({ queryKey: ['comments', id, type] });
    },
  });
}

export function useDeleteComment() {
  const qc = useQueryClient();

  return useMutation({
    mutationFn: async ({
      commentId,
      id,
      type = 'post',
    }: {
      commentId: string;
      id: string;
      type?: 'post' | 'reel';
    }) => {
      const { error } = await supabase.from('comments').delete().eq('id', commentId);
      if (error) throw error;
      return { id, type };
    },
    onSuccess: ({ id, type }) => {
      qc.invalidateQueries({ queryKey: ['comments', id, type] });
    },
  });
}
