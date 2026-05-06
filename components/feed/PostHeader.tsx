import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { Avatar } from '@/components/shared/Avatar';
import { VerifiedBadge } from '@/components/shared/VerifiedBadge';
import { colors, typography } from '@/lib/constants';
import type { Profile } from '@/types/database';
import Svg, { Circle } from 'react-native-svg';

interface PostHeaderProps {
  profile: Profile;
  locationName?: string;
  hasStory?: boolean;
  hasUnseenStory?: boolean;
  onOptionsPress?: () => void;
}

function ThreeDotsIcon() {
  return (
    <Svg width={20} height={20} viewBox="0 0 24 24">
      <Circle cx="5" cy="12" r="2" fill={colors.primaryText} />
      <Circle cx="12" cy="12" r="2" fill={colors.primaryText} />
      <Circle cx="19" cy="12" r="2" fill={colors.primaryText} />
    </Svg>
  );
}

export function PostHeader({
  profile,
  locationName,
  hasStory = false,
  hasUnseenStory = false,
  onOptionsPress,
}: PostHeaderProps) {
  return (
    <View style={styles.container}>
      <Avatar
        uri={profile.avatar_url}
        size={32}
        hasStory={hasStory}
        hasUnseenStory={hasUnseenStory}
        onPress={() => router.push(`/user/${profile.username}`)}
      />
      <Pressable
        style={styles.info}
        onPress={() => router.push(`/user/${profile.username}`)}
      >
        <View style={styles.nameRow}>
          <Text style={styles.username}>{profile.username}</Text>
          {profile.is_verified && <VerifiedBadge size={12} />}
        </View>
        {locationName ? (
          <Text style={styles.location} numberOfLines={1}>
            {locationName}
          </Text>
        ) : null}
      </Pressable>
      <Pressable onPress={onOptionsPress} style={styles.options} hitSlop={8}>
        <ThreeDotsIcon />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    height: 42,
    gap: 8,
  },
  info: {
    flex: 1,
    justifyContent: 'center',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  username: {
    ...typography.username,
    color: colors.primaryText,
  },
  location: {
    ...typography.tiny,
    color: colors.primaryText,
    marginTop: 1,
  },
  options: {
    padding: 4,
  },
});
