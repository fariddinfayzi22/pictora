import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { colors, typography } from '@/lib/constants';

export default function ShareScreen() {
  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <View style={styles.handle} />
      <Text style={styles.title}>Share</Text>
      <View style={styles.options}>
        {['Send in Direct', 'Share to...', 'Copy link', 'Share to Story'].map((opt) => (
          <Pressable key={opt} style={styles.option} onPress={() => router.back()}>
            <Text style={styles.optionText}>{opt}</Text>
          </Pressable>
        ))}
      </View>
      <Pressable style={styles.cancel} onPress={() => router.back()}>
        <Text style={styles.cancelText}>Cancel</Text>
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.surfaceElevated, paddingTop: 8 },
  handle: { width: 40, height: 4, borderRadius: 2, backgroundColor: colors.border, alignSelf: 'center', marginBottom: 16 },
  title: { ...typography.headerTitle, color: colors.primaryText, textAlign: 'center', marginBottom: 16 },
  options: { paddingHorizontal: 16 },
  option: {
    paddingVertical: 16,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.border,
  },
  optionText: { ...typography.body, color: colors.primaryText },
  cancel: { margin: 16, paddingVertical: 14, borderRadius: 12, backgroundColor: colors.border, alignItems: 'center' },
  cancelText: { ...typography.button, color: colors.primaryText },
});
