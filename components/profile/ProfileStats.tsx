import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { formatCount } from '@/lib/formatters';
import { colors, typography } from '@/lib/constants';
import type { Profile } from '@/types/database';

interface ProfileStatsProps {
  profile: Profile;
}

function StatItem({
  count,
  label,
  onPress,
}: {
  count: number;
  label: string;
  onPress?: () => void;
}) {
  return (
    <Pressable style={styles.stat} onPress={onPress}>
      <Text style={styles.count}>{formatCount(count)}</Text>
      <Text style={styles.label}>{label}</Text>
    </Pressable>
  );
}

export function ProfileStats({ profile }: ProfileStatsProps) {
  return (
    <View style={styles.container}>
      <StatItem count={profile.posts_count} label="Posts" />
      <StatItem
        count={profile.followers_count}
        label="Followers"
        onPress={() => router.push(`/(modals)/followers/${profile.id}`)}
      />
      <StatItem
        count={profile.following_count}
        label="Following"
        onPress={() => router.push(`/(modals)/following/${profile.id}`)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    flex: 1,
    justifyContent: 'space-around',
  },
  stat: {
    alignItems: 'center',
  },
  count: {
    ...typography.count,
    color: colors.primaryText,
  },
  label: {
    ...typography.small,
    color: colors.primaryText,
  },
});
