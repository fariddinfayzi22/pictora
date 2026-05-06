import React from 'react';
import { View, Text, Pressable, ScrollView, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { ProfileHeader } from '@/components/profile/ProfileHeader';
import { ProfileGrid } from '@/components/profile/ProfileGrid';
import { useProfileByUsername, useProfilePosts, useFollowStatus } from '@/hooks/useProfile';
import { useFollow } from '@/hooks/useFollow';
import { colors, typography } from '@/lib/constants';
import Svg, { Path } from 'react-native-svg';

export default function UserProfileScreen() {
  const { username } = useLocalSearchParams<{ username: string }>();
  const { data: profile, isLoading } = useProfileByUsername(username);
  const { data: posts } = useProfilePosts(profile?.id ?? '');
  const { data: followStatus = 'not_following' } = useFollowStatus(profile?.id ?? '');
  const { toggleFollow } = useFollow(profile?.id ?? '', followStatus);

  if (isLoading) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  if (!profile) return null;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Text style={styles.back}>‹</Text>
        </Pressable>
        <Text style={styles.username}>{profile.username}</Text>
        <Pressable hitSlop={8}>
          <Svg width={24} height={24} viewBox="0 0 24 24">
            <Path d="M5 12h14M12 5l7 7-7 7" stroke={colors.primaryText} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </Svg>
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <ProfileHeader
          profile={profile}
          followStatus={followStatus}
          onFollowToggle={toggleFollow}
          isOwnProfile={false}
        />

        <View style={styles.tabBar}>
          <Pressable style={[styles.tab, styles.activeTab]}>
            <Text style={styles.tabIcon}>⊞</Text>
          </Pressable>
          <Pressable style={styles.tab}>
            <Text style={styles.tabIcon}>⬛</Text>
          </Pressable>
        </View>

        <ProfileGrid posts={posts ?? []} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    height: 44,
  },
  back: { fontSize: 28, color: colors.primaryText },
  username: { ...typography.headerTitle, color: colors.primaryText },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    marginTop: 8,
  },
  tab: {
    flex: 1,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeTab: {
    borderBottomWidth: 1,
    borderBottomColor: colors.primaryText,
  },
  tabIcon: { fontSize: 18 },
});
