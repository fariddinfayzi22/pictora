import React from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, router } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { ProfileGrid } from '@/components/profile/ProfileGrid';
import { supabase } from '@/lib/supabase';
import { formatCount } from '@/lib/formatters';
import { colors, typography } from '@/lib/constants';

export default function HashtagScreen() {
  const { tag } = useLocalSearchParams<{ tag: string }>();

  const { data, isLoading } = useQuery({
    queryKey: ['hashtag', tag],
    queryFn: async () => {
      const { data } = await supabase
        .from('posts')
        .select('*')
        .contains('hashtags', [tag])
        .order('likes_count', { ascending: false })
        .limit(30);
      return data ?? [];
    },
  });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Text style={styles.back}>‹</Text>
        </Pressable>
        <Text style={styles.title}>#{tag}</Text>
        <View style={{ width: 24 }} />
      </View>

      {isLoading ? (
        <ActivityIndicator color={colors.primary} style={{ marginTop: 40 }} />
      ) : (
        <ProfileGrid posts={data ?? []} />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 44,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  back: { fontSize: 28, color: colors.primaryText, width: 24 },
  title: { flex: 1, ...typography.headerTitle, color: colors.primaryText, textAlign: 'center' },
});
