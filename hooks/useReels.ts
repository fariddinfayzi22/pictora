import { useInfiniteQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/stores/authStore';
import type { ReelWithProfile } from '@/types/database';

export function useReels() {
  const { user } = useAuthStore();

  return useInfiniteQuery({
    queryKey: ['reels'],
    queryFn: async ({ pageParam }) => {
      let query = supabase
        .from('reels')
        .select('*, profiles(*), reel_likes!left(user_id)')
        .order('created_at', { ascending: false })
        .limit(10);

      if (pageParam) {
        query = query.lt('created_at', pageParam as string);
      }

      const { data, error } = await query;
      if (error) throw error;

      return (data ?? []).map((r: any) => ({
        ...r,
        profiles: r.profiles,
        is_liked: (r.reel_likes ?? []).some((l: any) => l.user_id === user?.id),
      })) as ReelWithProfile[];
    },
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) =>
      lastPage.length === 10 ? lastPage[lastPage.length - 1].created_at : null,
  });
}
