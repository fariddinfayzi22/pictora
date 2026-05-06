import { useInfiniteQuery } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/stores/authStore';
import { FEED_PAGE_SIZE } from '@/lib/constants';
import type { PostWithProfile } from '@/types/database';

async function fetchFeedPage(userId: string, cursor: string | null): Promise<{
  posts: PostWithProfile[];
  nextCursor: string | null;
}> {
  let query = supabase
    .from('posts')
    .select(`
      *,
      profiles(*),
      post_likes!left(user_id),
      saved_posts!left(user_id)
    `)
    .eq('is_archived', false)
    .order('created_at', { ascending: false })
    .limit(FEED_PAGE_SIZE);

  if (cursor) {
    query = query.lt('created_at', cursor);
  }

  const { data, error } = await query;
  if (error) throw error;

  const posts = (data ?? []).map((p: any) => ({
    ...p,
    profiles: p.profiles,
    is_liked: (p.post_likes ?? []).some((l: any) => l.user_id === userId),
    is_saved: (p.saved_posts ?? []).some((s: any) => s.user_id === userId),
  }));

  const nextCursor = posts.length === FEED_PAGE_SIZE
    ? posts[posts.length - 1].created_at
    : null;

  return { posts, nextCursor };
}

export function useFeed() {
  const { user } = useAuthStore();

  return useInfiniteQuery({
    queryKey: ['feed', user?.id],
    queryFn: ({ pageParam }) => fetchFeedPage(user!.id, pageParam as string | null),
    initialPageParam: null as string | null,
    getNextPageParam: (lastPage) => lastPage.nextCursor,
    enabled: !!user,
  });
}
