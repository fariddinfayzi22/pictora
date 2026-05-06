import React from 'react';
import { View, Text, Pressable, StyleSheet, Image } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, typography } from '@/lib/constants';

export default function WelcomeScreen() {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <View style={styles.logoSection}>
          <Text style={styles.logo}>Pictora</Text>
        </View>

        <View style={styles.buttons}>
          <Pressable
            style={styles.signupButton}
            onPress={() => router.push('/(auth)/signup')}
          >
            <Text style={styles.signupText}>Create new account</Text>
          </Pressable>

          <Pressable
            style={styles.loginButton}
            onPress={() => router.push('/(auth)/login')}
          >
            <Text style={styles.loginText}>Log in</Text>
          </Pressable>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>from</Text>
          <Text style={styles.metaText}>Meta</Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 32,
    paddingBottom: 24,
  },
  logoSection: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: {
    fontSize: 48,
    fontWeight: '700',
    color: colors.primaryText,
    fontStyle: 'italic',
    letterSpacing: -1,
  },
  buttons: {
    width: '100%',
    gap: 12,
  },
  signupButton: {
    width: '100%',
    backgroundColor: colors.primary,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  signupText: {
    ...typography.button,
    color: colors.primaryText,
    fontSize: 15,
  },
  loginButton: {
    width: '100%',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  loginText: {
    ...typography.button,
    color: colors.primaryText,
    fontSize: 15,
  },
  footer: {
    marginTop: 24,
    alignItems: 'center',
    gap: 2,
  },
  footerText: {
    ...typography.small,
    color: colors.secondaryText,
  },
  metaText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.secondaryText,
  },
});
