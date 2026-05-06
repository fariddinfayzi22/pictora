import React, { useCallback } from 'react';
import {
  FlatList,
  View,
  Text,
  Pressable,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Svg, { Path } from 'react-native-svg';
import { FeedPost } from '@/components/feed/FeedPost';
import { StoriesBar } from '@/components/stories/StoriesBar';
import { PostSkeleton } from '@/components/shared/SkeletonLoader';
import { useFeed } from '@/hooks/useFeed';
import { useStories } from '@/hooks/useStories';
import { colors, typography } from '@/lib/constants';
import type { PostWithProfile } from '@/types/database';

function PictoraLogo() {
  return <Text style={styles.logo}>Pictora</Text>;
}

function HeartOutlineIcon() {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24">
      <Path
        d="M12 21.593c-5.63-5.539-11-10.297-11-14.402 0-3.791 3.068-5.191 5.281-5.191 1.312 0 4.151.501 5.719 4.457 1.59-3.968 4.464-4.447 5.726-4.447 2.54 0 5.274 1.621 5.274 5.181 0 4.069-5.136 8.625-11 14.402z"
        stroke={colors.primaryText}
        strokeWidth="2"
        fill="none"
      />
    </Svg>
  );
}

function MessengerIcon() {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24">
      <Path
        d="M12.003 2.001a9.705 9.705 0 1 1 0 19.41 9.705 9.705 0 0 1 0-19.41zm0 1.5a8.205 8.205 0 1 0 0 16.41 8.205 8.205 0 0 0 0-16.41zM7.5 10.207 12 14.207l4.5-4M12 7.5v6.5"
        stroke={colors.primaryText}
        strokeWidth="1.5"
        fill="none"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

export default function HomeScreen() {
  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, isLoading, refetch, isRefetching } = useFeed();
  const { data: stories } = useStories();

  const posts = data?.pages.flatMap((p) => p.posts) ?? [];

  const renderItem = useCallback(({ item }: { item: PostWithProfile }) => (
    <FeedPost post={item} />
  ), []);

  const ListHeader = useCallback(() => (
    <StoriesBar stories={stories ?? []} />
  ), [stories]);

  const ListFooter = useCallback(() =>
    isFetchingNextPage ? (
      <ActivityIndicator color={colors.primary} style={{ marginVertical: 16 }} />
    ) : null,
  [isFetchingNextPage]);

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <PictoraLogo />
        <View style={styles.headerActions}>
          <Pressable onPress={() => router.push('/notifications')} hitSlop={8}>
            <HeartOutlineIcon />
          </Pressable>
          <Pressable onPress={() => router.push('/messages')} hitSlop={8}>
            <MessengerIcon />
          </Pressable>
        </View>
      </View>

      {isLoading ? (
        <View>
          <PostSkeleton />
          <PostSkeleton />
        </View>
      ) : (
        <FlatList
          data={posts}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          ListHeaderComponent={ListHeader}
          ListFooterComponent={ListFooter}
          onEndReached={() => hasNextPage && fetchNextPage()}
          onEndReachedThreshold={0.5}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetch}
              tintColor={colors.primaryText}
            />
          }
          removeClippedSubviews
          maxToRenderPerBatch={5}
          windowSize={10}
          initialNumToRender={3}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    height: 44,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  logo: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.primaryText,
    fontStyle: 'italic',
    letterSpacing: -0.5,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
});
