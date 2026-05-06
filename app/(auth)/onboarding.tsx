import React from 'react';
import { View, Text, Pressable, StyleSheet, FlatList, ActivityIndicator } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useQuery } from '@tanstack/react-query';
import { Avatar } from '@/components/shared/Avatar';
import { FollowButton } from '@/components/profile/FollowButton';
import { useFollow } from '@/hooks/useFollow';
import { supabase } from '@/lib/supabase';
import { colors, typography } from '@/lib/constants';
import type { Profile } from '@/types/database';

function SuggestedUser({ profile }: { profile: Profile }) {
  const { status, toggleFollow } = useFollow(profile.id, 'not_following');

  return (
    <View style={styles.userItem}>
      <Avatar uri={profile.avatar_url} size={44} />
      <View style={styles.userInfo}>
        <Text style={styles.username}>{profile.username}</Text>
        <Text style={styles.fullName}>{profile.full_name}</Text>
      </View>
      <FollowButton status={status} onPress={toggleFollow} small />
    </View>
  );
}

export default function OnboardingScreen() {
  const { data: suggestions, isLoading } = useQuery({
    queryKey: ['onboarding-suggestions'],
    queryFn: async () => {
      const { data } = await supabase
        .from('profiles')
        .select('*')
        .order('followers_count', { ascending: false })
        .limit(20);
      return (data ?? []) as Profile[];
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Follow people you know</Text>
        <Text style={styles.subtitle}>
          Follow at least 5 people to get started
        </Text>
      </View>

      {isLoading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <FlatList
          data={suggestions}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <SuggestedUser profile={item} />}
          contentContainerStyle={styles.list}
        />
      )}

      <Pressable
        style={styles.doneButton}
        onPress={() => router.replace('/(tabs)')}
      >
        <Text style={styles.doneText}>Get started</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: { padding: 24, gap: 8 },
  title: { ...typography.headerTitle, color: colors.primaryText, fontSize: 22 },
  subtitle: { ...typography.body, color: colors.secondaryText },
  list: { paddingHorizontal: 16, gap: 4 },
  userItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, gap: 12 },
  userInfo: { flex: 1 },
  username: { ...typography.username, color: colors.primaryText },
  fullName: { ...typography.small, color: colors.secondaryText, marginTop: 2 },
  doneButton: {
    margin: 16,
    backgroundColor: colors.primary,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  doneText: { ...typography.button, color: colors.primaryText, fontSize: 15 },
});
