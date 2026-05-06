import React from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import Svg, { Path, Line } from 'react-native-svg';
import { ProfileHeader } from '@/components/profile/ProfileHeader';
import { ProfileGrid } from '@/components/profile/ProfileGrid';
import { useAuthStore } from '@/stores/authStore';
import { useProfilePosts } from '@/hooks/useProfile';
import { colors, typography } from '@/lib/constants';

function HamburgerIcon() {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24">
      <Line x1="3" y1="6" x2="21" y2="6" stroke={colors.primaryText} strokeWidth="2" strokeLinecap="round" />
      <Line x1="3" y1="12" x2="21" y2="12" stroke={colors.primaryText} strokeWidth="2" strokeLinecap="round" />
      <Line x1="3" y1="18" x2="21" y2="18" stroke={colors.primaryText} strokeWidth="2" strokeLinecap="round" />
    </Svg>
  );
}

function PlusIcon() {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24">
      <Path d="M12 5v14M5 12h14" stroke={colors.primaryText} strokeWidth="2" strokeLinecap="round" />
    </Svg>
  );
}

function GridIcon({ active }: { active: boolean }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24">
      <Path
        d="M3 3h7v7H3zM14 3h7v7h-7zM14 14h7v7h-7zM3 14h7v7H3z"
        fill={active ? colors.primaryText : 'none'}
        stroke={colors.primaryText}
        strokeWidth="1.5"
      />
    </Svg>
  );
}

function TagIcon({ active }: { active: boolean }) {
  return (
    <Svg width={24} height={24} viewBox="0 0 24 24">
      <Path
        d="M4 3h7l10 10-7 7L4 10V3z"
        fill={active ? colors.primaryText : 'none'}
        stroke={colors.primaryText}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <Path d="M8 7h.01" stroke={colors.primaryText} strokeWidth="2" strokeLinecap="round" />
    </Svg>
  );
}

export default function ProfileScreen() {
  const { user } = useAuthStore();
  const { data: posts, isLoading: postsLoading } = useProfilePosts(user?.id ?? '');

  if (!user) return null;

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={styles.username}>{user.username}</Text>
          <Svg width={16} height={16} viewBox="0 0 24 24">
            <Path d="M6 9l6 6 6-6" stroke={colors.primaryText} strokeWidth="2" strokeLinecap="round" fill="none" />
          </Svg>
        </View>
        <View style={styles.headerRight}>
          <Pressable
            onPress={() => router.push('/(modals)/new-post')}
            hitSlop={8}
          >
            <PlusIcon />
          </Pressable>
          <Pressable onPress={() => router.push('/settings')} hitSlop={8}>
            <HamburgerIcon />
          </Pressable>
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <ProfileHeader
          profile={user}
          isOwnProfile
          onEditProfile={() => router.push('/settings/edit-profile')}
        />

        <View style={styles.tabBar}>
          <Pressable style={[styles.tab, styles.activeTab]}>
            <GridIcon active />
          </Pressable>
          <Pressable style={styles.tab}>
            <TagIcon active={false} />
          </Pressable>
        </View>

        {postsLoading ? (
          <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
        ) : (
          <ProfileGrid posts={posts ?? []} />
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    height: 44,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  username: {
    ...typography.headerTitle,
    color: colors.primaryText,
  },
  tabBar: {
    flexDirection: 'row',
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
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
});
