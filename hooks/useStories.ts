import { useQuery, useMutation } from '@tanstack/react-query';
import { supabase } from '@/lib/supabase';
import { useAuthStore } from '@/stores/authStore';
import type { UserWithStories } from '@/types/database';

export function useStories() {
  const { user } = useAuthStore();

  return useQuery({
    queryKey: ['stories', user?.id],
    queryFn: async () => {
      const { data: followData } = await supabase
        .from('follows')
        .select('following_id')
        .eq('follower_id', user!.id)
        .eq('status', 'accepted');

      const followingIds = [user!.id, ...(followData?.map((f) => f.following_id) ?? [])];

      const { data: stories, error } = await supabase
        .from('stories')
        .select('*, profiles(*), story_views(viewer_id)')
        .in('user_id', followingIds)
        .gt('expires_at', new Date().toISOString())
        .order('created_at', { ascending: false });

      if (error) throw error;

      const byUser = new Map<string, UserWithStories>();

      for (const _story of stories ?? []) {
        const story = _story as any;
        const uid = story.user_id;
        if (!byUser.has(uid)) {
          byUser.set(uid, {
            profile: story.profiles,
            stories: [],
            has_unseen: false,
          });
        }
        const entry = byUser.get(uid)!;
        const isViewed = (story.story_views ?? []).some(
          (v: any) => v.viewer_id === user!.id
        );
        entry.stories.push({ ...story, profiles: story.profiles, is_viewed: isViewed });
        if (!isViewed) entry.has_unseen = true;
      }

      return Array.from(byUser.values());
    },
    enabled: !!user,
    staleTime: 1000 * 60,
  });
}

export function useMarkStoryViewed() {
  const { user } = useAuthStore();

  return useMutation({
    mutationFn: async (storyId: string) => {
      if (!user) return;
      await supabase
        .from('story_views')
        .upsert({ story_id: storyId, viewer_id: user.id });
    },
  });
}
