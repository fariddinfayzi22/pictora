import React from 'react';
import { Text, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { formatCount } from '@/lib/formatters';
import { colors, typography } from '@/lib/constants';

interface PostCommentPreviewProps {
  postId: string;
  commentsCount: number;
}

export function PostCommentPreview({ postId, commentsCount }: PostCommentPreviewProps) {
  if (commentsCount === 0) return null;

  return (
    <Pressable
      style={styles.container}
      onPress={() => router.push(`/(modals)/comments/${postId}`)}
    >
      <Text style={styles.text}>
        View all {formatCount(commentsCount)} comment{commentsCount !== 1 ? 's' : ''}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
    marginBottom: 2,
  },
  text: {
    ...typography.body,
    color: colors.secondaryText,
  },
});
