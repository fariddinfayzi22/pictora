import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { colors, typography } from '@/lib/constants';

export default function SecurityScreen() {
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Text style={styles.back}>‹</Text>
        </Pressable>
        <Text style={styles.title}>Security</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.row}>
        <Text style={styles.rowLabel}>Two-factor authentication</Text>
        <Text style={styles.rowDesc}>Add an extra layer of security to your account.</Text>
      </View>
      <View style={styles.row}>
        <Text style={styles.rowLabel}>Login activity</Text>
        <Text style={styles.rowDesc}>Review places where you're logged in.</Text>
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
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  rowLabel: { ...typography.body, color: colors.primaryText, fontWeight: '600', marginBottom: 4 },
  rowDesc: { ...typography.small, color: colors.secondaryText },
});
