import React from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { ProfileGrid } from '@/components/profile/ProfileGrid';
import { supabase } from '@/lib/supabase';
import { formatCount } from '@/lib/formatters';
import { colors, typography } from '@/lib/constants';
import type { Post } from '@/types/database';
import Svg, { Path } from 'react-native-svg';

function PinIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24">
      <Path
        d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"
        fill={colors.secondaryText}
      />
    </Svg>
  );
}

export default function LocationScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const locationName = decodeURIComponent(id);

  const { data: posts, isLoading } = useQuery({
    queryKey: ['location-posts', id],
    queryFn: async () => {
      const { data } = await supabase
        .from('posts')
        .select('*')
        .eq('location_name', locationName)
        .eq('is_archived', false)
        .order('likes_count', { ascending: false })
        .limit(60);
      return (data ?? []) as Post[];
    },
    staleTime: 1000 * 60 * 5,
  });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Text style={styles.back}>‹</Text>
        </Pressable>
        <Text style={styles.title} numberOfLines={1}>{locationName}</Text>
        <View style={{ width: 24 }} />
      </View>

      {!isLoading && (
        <View style={styles.meta}>
          <PinIcon />
          <Text style={styles.metaText}>
            {posts ? formatCount(posts.length) : '0'} posts
          </Text>
        </View>
      )}

      {isLoading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
      ) : posts && posts.length > 0 ? (
        <ScrollView showsVerticalScrollIndicator={false}>
          <ProfileGrid posts={posts} />
        </ScrollView>
      ) : (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>No posts from this location yet</Text>
        </View>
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
  title: {
    flex: 1,
    ...typography.headerTitle,
    color: colors.primaryText,
    textAlign: 'center',
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 6,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  metaText: { ...typography.small, color: colors.secondaryText },
  empty: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  emptyText: { ...typography.body, color: colors.secondaryText },
});
