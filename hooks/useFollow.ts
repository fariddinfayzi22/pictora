import { useState, useCallback } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/stores/authStore';
import { useHaptics } from './useHaptics';

type FollowStatus = 'not_following' | 'following' | 'pending' | 'self';

export function useFollow(targetUserId: string, initialStatus: FollowStatus) {
  const { user } = useAuthStore();
  const { selection } = useHaptics();
  const qc = useQueryClient();
  const [status, setStatus] = useState<FollowStatus>(initialStatus);

  const { mutate } = useMutation({
    mutationFn: async (action: 'follow' | 'unfollow') => {
      if (!user) throw new Error('Not authenticated');
      if (action === 'follow') {
        await supabase.from('follows').insert({
          follower_id: user.id,
          following_id: targetUserId,
          status: 'accepted',
        });
      } else {
        await supabase.from('follows').delete().match({
          follower_id: user.id,
          following_id: targetUserId,
        });
      }
    },
    onError: (_err, action) => {
      setStatus(action === 'follow' ? 'not_following' : 'following');
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['profile', targetUserId] });
      qc.invalidateQueries({ queryKey: ['follows', targetUserId] });
    },
  });

  const toggleFollow = useCallback(() => {
    if (!user || status === 'self') return;
    selection();
    if (status === 'not_following') {
      setStatus('following');
      mutate('follow');
    } else {
      setStatus('not_following');
      mutate('unfollow');
    }
  }, [status, user, selection, mutate]);

  return { status, toggleFollow };
}
