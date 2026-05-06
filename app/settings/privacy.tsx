import React from 'react';
import { View, Text, Pressable, StyleSheet, Switch } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useAuthStore } from '@/stores/authStore';
import { useUpdateProfile } from '@/hooks/useProfile';
import { colors, typography } from '@/lib/constants';

export default function PrivacyScreen() {
  const { user } = useAuthStore();
  const { mutate: updateProfile } = useUpdateProfile();

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Text style={styles.back}>‹</Text>
        </Pressable>
        <Text style={styles.title}>Account privacy</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.row}>
        <View style={styles.rowContent}>
          <Text style={styles.rowLabel}>Private account</Text>
          <Text style={styles.rowDesc}>
            When your account is private, only people you approve can see your photos and videos.
          </Text>
        </View>
        <Switch
          value={user?.is_private ?? false}
          onValueChange={(val) => updateProfile({ is_private: val })}
          trackColor={{ true: colors.primary }}
          thumbColor="white"
        />
      </View>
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    gap: 12,
  },
  rowContent: { flex: 1 },
  rowLabel: { ...typography.body, color: colors.primaryText, fontWeight: '600', marginBottom: 4 },
  rowDesc: { ...typography.small, color: colors.secondaryText, lineHeight: 16 },
});
