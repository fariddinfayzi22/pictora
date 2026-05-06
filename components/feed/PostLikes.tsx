import React from 'react';
import { Text, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { formatCount, formatLikesText } from '@/lib/formatters';
import { colors, typography } from '@/lib/constants';

interface PostLikesProps {
  postId: string;
  count: number;
  likedByUsername?: string | null;
  hideLikeCount?: boolean;
}

export function PostLikes({ postId, count, likedByUsername, hideLikeCount }: PostLikesProps) {
  if (hideLikeCount || count === 0) return null;

  return (
    <Pressable
      style={styles.container}
      onPress={() => router.push(`/(modals)/likes/${postId}`)}
    >
      <Text style={styles.text}>
        {formatLikesText(likedByUsername ?? null, count)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
    marginBottom: 4,
  },
  text: {
    ...typography.count,
    color: colors.primaryText,
  },
});
