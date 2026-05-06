import { useState, useCallback } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/stores/authStore';
import { useHaptics } from './useHaptics';

export function useLike(postId: string, initialLiked: boolean, initialCount: number) {
  const { user } = useAuthStore();
  const { medium } = useHaptics();
  const qc = useQueryClient();
  const [isLiked, setIsLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);

  const { mutate } = useMutation({
    mutationFn: async (liked: boolean) => {
      if (!user) throw new Error('Not authenticated');
      if (liked) {
        await supabase.from('post_likes').insert({ user_id: user.id, post_id: postId });
      } else {
        await supabase.from('post_likes').delete().match({ user_id: user.id, post_id: postId });
      }
    },
    onError: (_err, liked) => {
      setIsLiked(!liked);
      setCount((c) => (liked ? c - 1 : c + 1));
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['post', postId] });
    },
  });

  const toggleLike = useCallback(() => {
    if (!user) return;
    const newLiked = !isLiked;
    setIsLiked(newLiked);
    setCount((c) => (newLiked ? c + 1 : c - 1));
    if (newLiked) medium();
    mutate(newLiked);
  }, [isLiked, user, medium, mutate]);

  return { isLiked, count, toggleLike };
}

export function useReelLike(reelId: string, initialLiked: boolean, initialCount: number) {
  const { user } = useAuthStore();
  const { medium } = useHaptics();
  const qc = useQueryClient();
  const [isLiked, setIsLiked] = useState(initialLiked);
  const [count, setCount] = useState(initialCount);

  const { mutate } = useMutation({
    mutationFn: async (liked: boolean) => {
      if (!user) throw new Error('Not authenticated');
      if (liked) {
        await supabase.from('reel_likes').insert({ user_id: user.id, reel_id: reelId });
      } else {
        await supabase.from('reel_likes').delete().match({ user_id: user.id, reel_id: reelId });
      }
    },
    onError: (_err, liked) => {
      setIsLiked(!liked);
      setCount((c) => (liked ? c - 1 : c + 1));
    },
  });

  const toggleLike = useCallback(() => {
    if (!user) return;
    const newLiked = !isLiked;
    setIsLiked(newLiked);
    setCount((c) => (newLiked ? c + 1 : c - 1));
    if (newLiked) medium();
    mutate(newLiked);
  }, [isLiked, user, medium, mutate]);

  return { isLiked, count, toggleLike };
}
