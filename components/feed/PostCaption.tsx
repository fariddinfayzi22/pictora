import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { HashtagText } from '@/components/shared/HashtagText';
import { VerifiedBadge } from '@/components/shared/VerifiedBadge';
import { colors, typography, MAX_CAPTION_LINES } from '@/lib/constants';
import type { Profile } from '@/types/database';

interface PostCaptionProps {
  profile: Profile;
  caption: string;
}

export function PostCaption({ profile, caption }: PostCaptionProps) {
  const [expanded, setExpanded] = useState(false);
  if (!caption) return null;

  return (
    <View style={styles.container}>
      <Text style={styles.text} numberOfLines={expanded ? undefined : MAX_CAPTION_LINES}>
        <Text
          style={styles.username}
          onPress={() => router.push(`/user/${profile.username}`)}
        >
          {profile.username}
        </Text>
        {profile.is_verified && (
          <Text>{'  '}</Text>
        )}
        {'  '}
        <HashtagText text={caption} />
      </Text>
      {!expanded && caption.length > 100 && (
        <Pressable onPress={() => setExpanded(true)}>
          <Text style={styles.more}>more</Text>
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 12,
    marginBottom: 4,
  },
  text: {
    ...typography.caption,
    color: colors.primaryText,
  },
  username: {
    fontWeight: '600',
  },
  more: {
    ...typography.caption,
    color: colors.secondaryText,
  },
});
