import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Input } from '@/components/shared/Input';
import { useAuth } from '@/hooks/useAuth';
import { signupSchema, type SignupForm } from '@/lib/validators';
import { colors, typography } from '@/lib/constants';

export default function SignupScreen() {
  const { signUp } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [serverError, setServerError] = useState('');

  const {
    control,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignupForm>({
    resolver: zodResolver(signupSchema),
  });

  const onSubmit = async (data: SignupForm) => {
    try {
      setServerError('');
      await signUp(data.email, data.password, data.username, data.full_name);
      router.replace('/(auth)/onboarding');
    } catch (err: any) {
      setServerError(err.message ?? 'Something went wrong. Please try again.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <Pressable onPress={() => router.back()} style={styles.backButton}>
            <Text style={styles.backText}>‹</Text>
          </Pressable>

          <Text style={styles.title}>Pictora</Text>
          <Text style={styles.subtitle}>
            Sign up to see photos and videos from your friends.
          </Text>

          {serverError ? (
            <Text style={styles.serverError}>{serverError}</Text>
          ) : null}

          <View style={styles.form}>
            <Controller
              control={control}
              name="email"
              render={({ field: { onChange, value, onBlur } }) => (
                <Input
                  placeholder="Email"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  error={errors.email?.message}
                  returnKeyType="next"
                />
              )}
            />

            <Controller
              control={control}
              name="full_name"
              render={({ field: { onChange, value, onBlur } }) => (
                <Input
                  placeholder="Full name"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  error={errors.full_name?.message}
                  returnKeyType="next"
                />
              )}
            />

            <Controller
              control={control}
              name="username"
              render={({ field: { onChange, value, onBlur } }) => (
                <Input
                  placeholder="Username"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  autoCapitalize="none"
                  autoCorrect={false}
                  error={errors.username?.message}
                  returnKeyType="next"
                />
              )}
            />

            <Controller
              control={control}
              name="password"
              render={({ field: { onChange, value, onBlur } }) => (
                <Input
                  placeholder="Password"
                  value={value}
                  onChangeText={onChange}
                  onBlur={onBlur}
                  secureTextEntry={!showPassword}
                  error={errors.password?.message}
                  returnKeyType="done"
                  onSubmitEditing={handleSubmit(onSubmit)}
                  rightElement={
                    <Pressable onPress={() => setShowPassword(!showPassword)}>
                      <Text style={styles.showHide}>
                        {showPassword ? 'Hide' : 'Show'}
                      </Text>
                    </Pressable>
                  }
                />
              )}
            />

            <Pressable
              style={[styles.signupButton, isSubmitting && styles.loading]}
              onPress={handleSubmit(onSubmit)}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator color={colors.primaryText} />
              ) : (
                <Text style={styles.signupText}>Sign up</Text>
              )}
            </Pressable>
          </View>

          <View style={styles.terms}>
            <Text style={styles.termsText}>
              By signing up, you agree to our{' '}
              <Text style={styles.termsLink}>Terms</Text>,{' '}
              <Text style={styles.termsLink}>Privacy Policy</Text> and{' '}
              <Text style={styles.termsLink}>Cookies Policy</Text>.
            </Text>
          </View>

          <View style={styles.loginRow}>
            <Text style={styles.loginLabel}>Have an account?</Text>
            <Pressable onPress={() => router.push('/(auth)/login')}>
              <Text style={styles.loginLink}>Log in.</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 32,
    paddingTop: 16,
    paddingBottom: 32,
  },
  backButton: {
    marginBottom: 24,
  },
  backText: {
    fontSize: 32,
    color: colors.primaryText,
    lineHeight: 32,
  },
  title: {
    fontSize: 36,
    fontWeight: '700',
    color: colors.primaryText,
    fontStyle: 'italic',
    textAlign: 'center',
    marginBottom: 16,
    letterSpacing: -0.5,
  },
  subtitle: {
    ...typography.body,
    color: colors.secondaryText,
    textAlign: 'center',
    marginBottom: 24,
    lineHeight: 20,
  },
  serverError: {
    ...typography.small,
    color: colors.error,
    textAlign: 'center',
    marginBottom: 16,
    backgroundColor: 'rgba(237,73,86,0.1)',
    padding: 12,
    borderRadius: 8,
  },
  form: {
    gap: 12,
  },
  showHide: {
    ...typography.small,
    color: colors.primary,
    fontWeight: '600',
  },
  signupButton: {
    backgroundColor: colors.primary,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  loading: {
    opacity: 0.8,
  },
  signupText: {
    ...typography.button,
    color: colors.primaryText,
    fontSize: 15,
  },
  terms: {
    marginTop: 20,
    marginBottom: 24,
  },
  termsText: {
    ...typography.tiny,
    color: colors.secondaryText,
    textAlign: 'center',
    lineHeight: 16,
  },
  termsLink: {
    color: colors.primary,
    fontWeight: '600',
  },
  loginRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 4,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
    paddingTop: 16,
  },
  loginLabel: {
    ...typography.small,
    color: colors.secondaryText,
  },
  loginLink: {
    ...typography.small,
    color: colors.primary,
    fontWeight: '600',
  },
});
