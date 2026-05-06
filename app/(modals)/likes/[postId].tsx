import React from 'react';
import { View, Text, FlatList, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Avatar } from '@/components/shared/Avatar';
import { FollowButton } from '@/components/profile/FollowButton';
import { VerifiedBadge } from '@/components/shared/VerifiedBadge';
import { useFollow } from '@/hooks/useFollow';
import { supabase } from '@/lib/supabase';
import { colors, typography } from '@/lib/constants';
import type { Profile } from '@/types/database';

function UserRow({ profile }: { profile: Profile }) {
  const { status, toggleFollow } = useFollow(profile.id, 'not_following');
  return (
    <Pressable
      style={styles.userRow}
      onPress={() => router.push(`/user/${profile.username}`)}
    >
      <Avatar uri={profile.avatar_url} size={44} />
      <View style={styles.userInfo}>
        <View style={styles.nameRow}>
          <Text style={styles.username}>{profile.username}</Text>
          {profile.is_verified && <VerifiedBadge size={12} />}
        </View>
        <Text style={styles.fullName}>{profile.full_name}</Text>
      </View>
      <FollowButton status={status} onPress={toggleFollow} small />
    </Pressable>
  );
}

export default function LikesScreen() {
  const { postId } = useLocalSearchParams<{ postId: string }>();

  const { data, isLoading } = useQuery({
    queryKey: ['post-likes', postId],
    queryFn: async () => {
      const { data } = await supabase
        .from('post_likes')
        .select('profiles(*)')
        .eq('post_id', postId)
        .order('created_at', { ascending: false });
      return (data ?? []).map((d: any) => d.profiles as Profile);
    },
  });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Text style={styles.back}>‹</Text>
        </Pressable>
        <Text style={styles.title}>Likes</Text>
        <View style={{ width: 24 }} />
      </View>
      {isLoading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={data}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <UserRow profile={item} />}
          contentContainerStyle={styles.list}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 44,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  back: { fontSize: 28, color: colors.primaryText, width: 24 },
  title: { flex: 1, ...typography.headerTitle, color: colors.primaryText, textAlign: 'center' },
  list: { paddingHorizontal: 16 },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 12,
  },
  userInfo: { flex: 1 },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  username: { ...typography.username, color: colors.primaryText },
  fullName: { ...typography.small, color: colors.secondaryText, marginTop: 2 },
});
