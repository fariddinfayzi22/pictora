import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Avatar } from '@/components/shared/Avatar';
import { truncateUsername } from '@/lib/formatters';
import { colors, typography } from '@/lib/constants';
import type { UserWithStories } from '@/types/database';

interface StoryCircleProps {
  userStories: UserWithStories;
  index: number;
}

export function StoryCircle({ userStories, index }: StoryCircleProps) {
  const { profile, has_unseen } = userStories;

  return (
    <Pressable
      style={styles.container}
      onPress={() => router.push(`/story/${profile.id}`)}
    >
      <Avatar
        uri={profile.avatar_url}
        size={56}
        hasStory
        hasUnseenStory={has_unseen}
      />
      <Text style={styles.username} numberOfLines={1}>
        {truncateUsername(profile.username)}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 72,
    alignItems: 'center',
    gap: 4,
  },
  username: {
    ...typography.tiny,
    color: colors.primaryText,
    textAlign: 'center',
  },
});
