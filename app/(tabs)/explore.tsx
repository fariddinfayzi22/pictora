import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { Avatar } from '@/components/shared/Avatar';
import { FollowButton } from '@/components/profile/FollowButton';
import { ProfileGrid } from '@/components/profile/ProfileGrid';
import { useSearch } from '@/hooks/useSearch';
import { useFollow } from '@/hooks/useFollow';
import { supabase } from '@/lib/supabase';
import { formatCount } from '@/lib/formatters';
import { colors, typography } from '@/lib/constants';
import type { Profile, Hashtag, Post } from '@/types/database';
import Svg, { Path } from 'react-native-svg';

const { width } = Dimensions.get('window');

function SearchIcon() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24">
      <Path d="M19 10.5A8.5 8.5 0 1 1 10.5 2a8.5 8.5 0 0 1 8.5 8.5Z" stroke={colors.secondaryText} strokeWidth="2" fill="none" />
      <Path d="M16.511 16.511 22 22" stroke={colors.secondaryText} strokeWidth="2" strokeLinecap="round" />
    </Svg>
  );
}

function UserResult({ profile }: { profile: Profile }) {
  const { status, toggleFollow } = useFollow(profile.id, 'not_following');
  return (
    <Pressable
      style={styles.userResult}
      onPress={() => router.push(`/user/${profile.username}`)}
    >
      <Avatar uri={profile.avatar_url} size={44} />
      <View style={styles.userResultInfo}>
        <Text style={styles.username}>{profile.username}</Text>
        <Text style={styles.fullName}>{profile.full_name}</Text>
      </View>
      <FollowButton status={status} onPress={toggleFollow} small />
    </Pressable>
  );
}

function HashtagResult({ hashtag }: { hashtag: Hashtag }) {
  return (
    <Pressable
      style={styles.hashtagResult}
      onPress={() => router.push(`/hashtag/${hashtag.name}`)}
    >
      <View style={styles.hashtagIcon}>
        <Text style={styles.hashtagSymbol}>#</Text>
      </View>
      <View>
        <Text style={styles.hashtagName}>#{hashtag.name}</Text>
        <Text style={styles.hashtagCount}>{formatCount(hashtag.posts_count)} posts</Text>
      </View>
    </Pressable>
  );
}

function ExploreGrid({ posts }: { posts: Post[] }) {
  return <ProfileGrid posts={posts} />;
}

export default function ExploreScreen() {
  const { query, setQuery, clearQuery, results } = useSearch();
  const isSearching = query.trim().length > 0;

  const { data: explorePosts, isLoading: exploreLoading } = useQuery({
    queryKey: ['explore-posts'],
    queryFn: async () => {
      const { data } = await supabase
        .from('posts')
        .select('*')
        .eq('is_archived', false)
        .order('likes_count', { ascending: false })
        .limit(60);
      return (data ?? []) as Post[];
    },
    enabled: !isSearching,
    staleTime: 1000 * 60 * 5,
  });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.searchBar}>
        <View style={styles.searchInput}>
          <SearchIcon />
          <TextInput
            style={styles.input}
            placeholder="Search"
            placeholderTextColor={colors.secondaryText}
            value={query}
            onChangeText={setQuery}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
          />
          {query.length > 0 && (
            <Pressable onPress={clearQuery} hitSlop={8}>
              <Text style={styles.clearText}>✕</Text>
            </Pressable>
          )}
        </View>
      </View>

      {isSearching ? (
        <View style={{ flex: 1 }}>
          {results.isLoading ? (
            <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
          ) : (
            <FlatList
              data={[
                ...(results.data?.users ?? []).map((u) => ({ type: 'user' as const, data: u as Profile })),
                ...(results.data?.hashtags ?? []).map((h) => ({ type: 'hashtag' as const, data: h as Hashtag })),
              ]}
              keyExtractor={(item) => `${item.type}-${(item.data as Profile | Hashtag).id}`}
              renderItem={({ item }) =>
                item.type === 'user' ? (
                  <UserResult profile={item.data as Profile} />
                ) : (
                  <HashtagResult hashtag={item.data as Hashtag} />
                )
              }
              contentContainerStyle={styles.results}
              ListEmptyComponent={
                <Text style={styles.emptyText}>No results for "{query}"</Text>
              }
            />
          )}
        </View>
      ) : exploreLoading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <ScrollView showsVerticalScrollIndicator={false}>
          <ExploreGrid posts={explorePosts ?? []} />
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  searchBar: { paddingHorizontal: 12, paddingVertical: 8 },
  searchInput: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    borderRadius: 10,
    paddingHorizontal: 10,
    height: 36,
    gap: 8,
  },
  input: { flex: 1, color: colors.primaryText, fontSize: 16 },
  clearText: { color: colors.secondaryText, fontSize: 14 },
  results: { paddingHorizontal: 16 },
  emptyText: {
    ...typography.body,
    color: colors.secondaryText,
    textAlign: 'center',
    marginTop: 40,
  },
  userResult: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    gap: 12,
  },
  userResultInfo: { flex: 1 },
  username: { ...typography.username, color: colors.primaryText },
  fullName: { ...typography.small, color: colors.secondaryText, marginTop: 2 },
  hashtagResult: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    gap: 12,
  },
  hashtagIcon: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  hashtagSymbol: { fontSize: 20, fontWeight: '700', color: colors.primaryText },
  hashtagName: { ...typography.username, color: colors.primaryText },
  hashtagCount: { ...typography.small, color: colors.secondaryText, marginTop: 2 },
});
