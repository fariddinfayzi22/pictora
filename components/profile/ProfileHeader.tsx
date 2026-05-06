import React from 'react';
import { View, Text, Pressable, StyleSheet, Linking } from 'react-native';
import { Avatar } from '@/components/shared/Avatar';
import { VerifiedBadge } from '@/components/shared/VerifiedBadge';
import { ProfileStats } from './ProfileStats';
import { FollowButton } from './FollowButton';
import { colors, typography } from '@/lib/constants';
import type { Profile } from '@/types/database';

type FollowStatus = 'not_following' | 'following' | 'pending' | 'self';

interface ProfileHeaderProps {
  profile: Profile;
  followStatus?: FollowStatus;
  onFollowToggle?: () => void;
  onEditProfile?: () => void;
  isOwnProfile?: boolean;
}

export function ProfileHeader({
  profile,
  followStatus = 'not_following',
  onFollowToggle,
  onEditProfile,
  isOwnProfile = false,
}: ProfileHeaderProps) {
  return (
    <View style={styles.container}>
      <View style={styles.topRow}>
        <Avatar uri={profile.avatar_url} size={77} hasStory={false} />
        <ProfileStats profile={profile} />
      </View>

      <View style={styles.bio}>
        <View style={styles.nameRow}>
          <Text style={styles.fullName}>{profile.full_name}</Text>
          {profile.is_verified && <VerifiedBadge size={14} />}
        </View>
        {profile.bio ? (
          <Text style={styles.bioText}>{profile.bio}</Text>
        ) : null}
        {profile.website ? (
          <Pressable onPress={() => Linking.openURL(profile.website)}>
            <Text style={styles.website}>{profile.website.replace(/^https?:\/\//, '')}</Text>
          </Pressable>
        ) : null}
      </View>

      <View style={styles.actions}>
        {isOwnProfile ? (
          <Pressable style={styles.editButton} onPress={onEditProfile}>
            <Text style={styles.editText}>Edit profile</Text>
          </Pressable>
        ) : (
          <FollowButton status={followStatus} onPress={onFollowToggle ?? (() => {})} />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 12,
    gap: 12,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  bio: {
    gap: 2,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  fullName: {
    ...typography.body,
    fontWeight: '700',
    color: colors.primaryText,
  },
  bioText: {
    ...typography.body,
    color: colors.primaryText,
    lineHeight: 18,
  },
  website: {
    ...typography.body,
    color: colors.primary,
    fontWeight: '500',
  },
  actions: {
    flexDirection: 'row',
    gap: 8,
  },
  editButton: {
    flex: 1,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
  },
  editText: {
    ...typography.button,
    color: colors.primaryText,
  },
});
