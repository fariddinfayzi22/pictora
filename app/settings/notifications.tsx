import React from 'react';
import { View, Text, Pressable, StyleSheet, Switch, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { colors, typography } from '@/lib/constants';

const NOTIFICATION_SETTINGS = [
  { key: 'likes', label: 'Likes', desc: 'When someone likes your post' },
  { key: 'comments', label: 'Comments', desc: 'When someone comments on your post' },
  { key: 'follows', label: 'New followers', desc: 'When someone follows you' },
  { key: 'mentions', label: 'Mentions', desc: 'When someone mentions you' },
  { key: 'messages', label: 'Direct messages', desc: 'When you receive a new message' },
];

export default function NotificationSettingsScreen() {
  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} hitSlop={8}>
          <Text style={styles.back}>‹</Text>
        </Pressable>
        <Text style={styles.title}>Notifications</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView>
        {NOTIFICATION_SETTINGS.map((setting) => (
          <View key={setting.key} style={styles.row}>
            <View style={styles.rowContent}>
              <Text style={styles.rowLabel}>{setting.label}</Text>
              <Text style={styles.rowDesc}>{setting.desc}</Text>
            </View>
            <Switch
              value={true}
              trackColor={{ true: colors.primary }}
              thumbColor="white"
              onValueChange={() => {}}
            />
          </View>
        ))}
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
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
    gap: 12,
  },
  rowContent: { flex: 1 },
  rowLabel: { ...typography.body, color: colors.primaryText, fontWeight: '600' },
  rowDesc: { ...typography.small, color: colors.secondaryText, marginTop: 2 },
});
