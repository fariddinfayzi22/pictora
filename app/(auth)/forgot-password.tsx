import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet, ActivityIndicator, Alert } from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Input } from '@/components/shared/Input';
import { supabase } from '@/lib/supabase';
import { colors, typography } from '@/lib/constants';

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);

  const handleReset = async () => {
    if (!email) return;
    setLoading(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email);
      if (error) throw error;
      Alert.alert(
        'Check your email',
        'We sent a password reset link to ' + email,
        [{ text: 'OK', onPress: () => router.back() }]
      );
    } catch (err: any) {
      Alert.alert('Error', err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>
        <Pressable onPress={() => router.back()} style={styles.backButton}>
          <Text style={styles.backText}>‹</Text>
        </Pressable>

        <Text style={styles.title}>Trouble logging in?</Text>
        <Text style={styles.subtitle}>
          Enter your email and we'll send you a link to get back into your account.
        </Text>

        <View style={styles.form}>
          <Input
            placeholder="Email"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            returnKeyType="done"
          />

          <Pressable
            style={[styles.button, loading && styles.loading]}
            onPress={handleReset}
            disabled={loading || !email}
          >
            {loading ? (
              <ActivityIndicator color={colors.primaryText} />
            ) : (
              <Text style={styles.buttonText}>Send login link</Text>
            )}
          </Pressable>
        </View>

        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>OR</Text>
          <View style={styles.dividerLine} />
        </View>

        <Pressable onPress={() => router.push('/(auth)/signup')}>
          <Text style={styles.createLink}>Create new account</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { flex: 1, paddingHorizontal: 32, paddingTop: 16 },
  backButton: { marginBottom: 32 },
  backText: { fontSize: 32, color: colors.primaryText, lineHeight: 32 },
  title: { ...typography.headerTitle, color: colors.primaryText, textAlign: 'center', marginBottom: 12, fontSize: 18 },
  subtitle: { ...typography.body, color: colors.secondaryText, textAlign: 'center', lineHeight: 20, marginBottom: 24 },
  form: { gap: 12 },
  button: { backgroundColor: colors.primary, paddingVertical: 12, borderRadius: 12, alignItems: 'center' },
  loading: { opacity: 0.8 },
  buttonText: { ...typography.button, color: colors.primaryText, fontSize: 15 },
  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 24, gap: 12 },
  dividerLine: { flex: 1, height: StyleSheet.hairlineWidth, backgroundColor: colors.border },
  dividerText: { ...typography.small, color: colors.secondaryText, fontWeight: '600' },
  createLink: { ...typography.button, color: colors.primaryText, textAlign: 'center' },
});
