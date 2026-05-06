import React from 'react';
import { View, Text, Pressable, StyleSheet, ScrollView, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useAuth } from '@/hooks/useAuth';
import { colors, typography } from '@/lib/constants';
import Svg, { Path } from 'react-native-svg';

function ChevronRight() {
  return (
    <Svg width={16} height={16} viewBox="0 0 24 24">
      <Path d="M9 18l6-6-6-6" stroke={colors.secondaryText} strokeWidth="2" strokeLinecap="round" fill="none" />
    </Svg>
  );
}

function SettingsRow({
  label,
  onPress,
  destructive,
}: {
  label: string;
  onPress: () => void;
  destructive?: boolean;
}) {
  return (
    <Pressable style={styles.row} onPress={onPress}>
      <Text style={[styles.rowLabel, destructive && styles.destructive]}>{label}</Text>
      {!destructive && <ChevronRight />}
    </Pressable>
  );
}

export default function SettingsScreen() {
  const { signOut } = useAuth();

  const handleLogout = () => {
    Alert.alert('Log out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Log out', style: 'destructive', onPress: signOut },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Text style={styles.back}>‹</Text>
        </Pressable>
        <Text style={styles.title}>Settings and privacy</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView>
        <Text style={styles.section}>Account</Text>
        <SettingsRow label="Edit profile" onPress={() => router.push('/settings/edit-profile')} />
        <SettingsRow label="Account privacy" onPress={() => router.push('/settings/privacy')} />
        <SettingsRow label="Notifications" onPress={() => router.push('/settings/notifications')} />
        <SettingsRow label="Security" onPress={() => router.push('/settings/security')} />

        <Text style={styles.section}>More</Text>
        <SettingsRow label="About" onPress={() => {}} />
        <SettingsRow label="Help" onPress={() => {}} />

        <View style={styles.logoutSection}>
          <SettingsRow label="Log out" onPress={handleLogout} destructive />
        </View>
      </ScrollView>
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
  section: {
    ...typography.small,
    color: colors.secondaryText,
    fontWeight: '600',
    paddingHorizontal: 16,
    paddingTop: 24,
    paddingBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  rowLabel: { ...typography.body, color: colors.primaryText },
  destructive: { color: colors.error },
  logoutSection: { marginTop: 24 },
});
