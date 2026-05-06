import React, { useCallback } from 'react';
import { View, Pressable, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { colors } from '@/lib/constants';
import { router } from 'expo-router';

interface PostActionsProps {
  postId: string;
  isLiked: boolean;
  isSaved: boolean;
  onLike: () => void;
  onSave: () => void;
  disableComments?: boolean;
}

function HeartIcon({ filled, color }: { filled: boolean; color: string }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24">
      {filled ? (
        <Path
          d="M12 21.593c-5.63-5.539-11-10.297-11-14.402 0-3.791 3.068-5.191 5.281-5.191 1.312 0 4.151.501 5.719 4.457 1.59-3.968 4.464-4.447 5.726-4.447 2.54 0 5.274 1.621 5.274 5.181 0 4.069-5.136 8.625-11 14.402z"
          fill={color}
        />
      ) : (
        <Path
          d="M12 21.593c-5.63-5.539-11-10.297-11-14.402 0-3.791 3.068-5.191 5.281-5.191 1.312 0 4.151.501 5.719 4.457 1.59-3.968 4.464-4.447 5.726-4.447 2.54 0 5.274 1.621 5.274 5.181 0 4.069-5.136 8.625-11 14.402z"
          stroke={color}
          strokeWidth="2"
          fill="none"
        />
      )}
    </Svg>
  );
}

function CommentIcon() {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24">
      <Path
        d="M20.656 17.008a9.993 9.993 0 1 0-3.59 3.615L22 22Z"
        stroke={colors.primaryText}
        strokeWidth="2"
        fill="none"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function ShareIcon() {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24">
      <Path
        d="M22 3L9.218 10.083M11.698 20.334L22 3.001H2L9.218 10.084l2.48 10.25Z"
        stroke={colors.primaryText}
        strokeWidth="2"
        fill="none"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

function BookmarkIcon({ filled }: { filled: boolean }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24">
      {filled ? (
        <Path d="M20 22L12 17 4 22V4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v18z" fill={colors.primaryText} />
      ) : (
        <Path
          d="M20 22L12 17 4 22V4a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v18z"
          stroke={colors.primaryText}
          strokeWidth="2"
          fill="none"
          strokeLinejoin="round"
        />
      )}
    </Svg>
  );
}

export function PostActions({
  postId,
  isLiked,
  isSaved,
  onLike,
  onSave,
  disableComments,
}: PostActionsProps) {
  const likeScale = useSharedValue(1);

  const handleLike = useCallback(() => {
    likeScale.value = withSequence(
      withTiming(1.3, { duration: 100 }),
      withTiming(1.0, { duration: 100 })
    );
    onLike();
  }, [onLike]);

  const likeStyle = useAnimatedStyle(() => ({
    transform: [{ scale: likeScale.value }],
  }));

  return (
    <View style={styles.container}>
      <View style={styles.left}>
        <Animated.View style={likeStyle}>
          <Pressable onPress={handleLike} hitSlop={8}>
            <HeartIcon filled={isLiked} color={isLiked ? colors.like : colors.primaryText} />
          </Pressable>
        </Animated.View>

        {!disableComments && (
          <Pressable
            onPress={() => router.push(`/(modals)/comments/${postId}`)}
            hitSlop={8}
            style={styles.action}
          >
            <CommentIcon />
          </Pressable>
        )}

        <Pressable
          onPress={() => router.push(`/(modals)/share/${postId}`)}
          hitSlop={8}
          style={styles.action}
        >
          <ShareIcon />
        </Pressable>
      </View>

      <Pressable onPress={onSave} hitSlop={8}>
        <BookmarkIcon filled={isSaved} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 4,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  action: {},
});
