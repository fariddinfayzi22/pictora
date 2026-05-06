import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View, FlatList, StyleSheet, Dimensions, Text, Pressable } from 'react-native';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useReels } from '@/hooks/useReels';
import { useReelLike } from '@/hooks/useLike';
import { Avatar } from '@/components/shared/Avatar';
import { router } from 'expo-router';
import { formatCount } from '@/lib/formatters';
import { colors } from '@/lib/constants';
import Svg, { Path } from 'react-native-svg';
import type { ReelWithProfile } from '@/types/database';

const { height: SCREEN_HEIGHT, width: SCREEN_WIDTH } = Dimensions.get('window');

function HeartIcon({ filled }: { filled: boolean }) {
  return (
    <Svg width={28} height={28} viewBox="0 0 24 24">
      <Path
        d="M12 21.593c-5.63-5.539-11-10.297-11-14.402 0-3.791 3.068-5.191 5.281-5.191 1.312 0 4.151.501 5.719 4.457 1.59-3.968 4.464-4.447 5.726-4.447 2.54 0 5.274 1.621 5.274 5.181 0 4.069-5.136 8.625-11 14.402z"
        fill={filled ? colors.like : 'none'}
        stroke={filled ? colors.like : 'white'}
        strokeWidth="1.5"
      />
    </Svg>
  );
}

function CommentIcon() {
  return (
    <Svg width={28} height={28} viewBox="0 0 24 24">
      <Path
        d="M20.656 17.008a9.993 9.993 0 1 0-3.59 3.615L22 22Z"
        stroke="white"
        strokeWidth="2"
        fill="none"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function ShareIcon() {
  return (
    <Svg width={28} height={28} viewBox="0 0 24 24">
      <Path
        d="M22 3L9.218 10.083M11.698 20.334L22 3.001H2L9.218 10.084l2.48 10.25Z"
        stroke="white"
        strokeWidth="2"
        fill="none"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function ReelItem({ reel, isActive }: { reel: ReelWithProfile; isActive: boolean }) {
  const { isLiked, count, toggleLike } = useReelLike(reel.id, reel.is_liked ?? false, reel.likes_count);

  const player = useVideoPlayer(reel.video_url ?? null, (p) => {
    p.loop = true;
  });

  useEffect(() => {
    if (isActive) {
      player.play();
    } else {
      player.pause();
    }
  }, [isActive]);

  return (
    <View style={styles.reelContainer}>
      {reel.video_url ? (
        <VideoView
          player={player}
          style={StyleSheet.absoluteFill}
          contentFit="cover"
          allowsFullscreen={false}
          allowsPictureInPicture={false}
        />
      ) : (
        <View style={styles.reelBackground}>
          <Text style={styles.placeholderText}>🎬</Text>
        </View>
      )}

      <View style={styles.sideActions}>
        <Pressable style={styles.action} onPress={toggleLike}>
          <HeartIcon filled={isLiked} />
          <Text style={styles.actionCount}>{formatCount(count)}</Text>
        </Pressable>

        <Pressable
          style={styles.action}
          onPress={() => router.push(`/(modals)/comments/${reel.id}?type=reel`)}
        >
          <CommentIcon />
          <Text style={styles.actionCount}>{formatCount(reel.comments_count)}</Text>
        </Pressable>

        <Pressable style={styles.action}>
          <ShareIcon />
        </Pressable>

        <View style={styles.audioRecord}>
          <Text style={styles.audioRecordText}>♪</Text>
        </View>
      </View>

      <View style={styles.bottomInfo}>
        <Pressable
          style={styles.userRow}
          onPress={() => router.push(`/user/${reel.profiles.username}`)}
        >
          <Avatar uri={reel.profiles.avatar_url} size={32} />
          <Text style={styles.username}>{reel.profiles.username}</Text>
          <Pressable style={styles.followButton}>
            <Text style={styles.followText}>Follow</Text>
          </Pressable>
        </Pressable>
        {reel.caption ? (
          <Text style={styles.caption} numberOfLines={2}>{reel.caption}</Text>
        ) : null}
        <Text style={styles.audioName}>♪ {reel.audio_name}</Text>
      </View>
    </View>
  );
}

export default function ReelsScreen() {
  const { data, fetchNextPage, hasNextPage } = useReels();
  const reels = data?.pages.flat() ?? [];
  const [activeIndex, setActiveIndex] = useState(0);

  const viewabilityConfig = useRef({ itemVisiblePercentThreshold: 80 }).current;

  const onViewableItemsChanged = useCallback(({ viewableItems }: any) => {
    if (viewableItems.length > 0) {
      setActiveIndex(viewableItems[0].index ?? 0);
    }
  }, []);

  return (
    <View style={styles.container}>
      <FlatList
        data={reels}
        keyExtractor={(item) => item.id}
        renderItem={({ item, index }) => (
          <ReelItem reel={item} isActive={index === activeIndex} />
        )}
        pagingEnabled
        showsVerticalScrollIndicator={false}
        snapToInterval={SCREEN_HEIGHT}
        snapToAlignment="start"
        decelerationRate="fast"
        onEndReached={() => hasNextPage && fetchNextPage()}
        onEndReachedThreshold={0.5}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={viewabilityConfig}
        removeClippedSubviews
        maxToRenderPerBatch={3}
        windowSize={5}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  reelContainer: {
    width: SCREEN_WIDTH,
    height: SCREEN_HEIGHT,
    position: 'relative',
  },
  reelBackground: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#111',
    alignItems: 'center',
    justifyContent: 'center',
  },
  placeholderText: {
    fontSize: 80,
  },
  sideActions: {
    position: 'absolute',
    right: 12,
    bottom: 120,
    alignItems: 'center',
    gap: 20,
  },
  action: {
    alignItems: 'center',
    gap: 4,
  },
  actionCount: {
    color: 'white',
    fontSize: 12,
    fontWeight: '600',
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  audioRecord: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.5)',
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  audioRecordText: {
    color: 'white',
    fontSize: 16,
  },
  bottomInfo: {
    position: 'absolute',
    left: 12,
    right: 64,
    bottom: 80,
    gap: 8,
  },
  userRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  username: {
    color: 'white',
    fontWeight: '700',
    fontSize: 14,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  followButton: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'white',
  },
  followText: {
    color: 'white',
    fontSize: 12,
    fontWeight: '700',
  },
  caption: {
    color: 'white',
    fontSize: 14,
    lineHeight: 18,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  audioName: {
    color: 'white',
    fontSize: 13,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
});
