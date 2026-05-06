import React, { useState } from 'react';
import { TextInput, View, Text, Pressable, StyleSheet, TextInputProps } from 'react-native';
import { colors, typography } from '@/lib/constants';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  rightElement?: React.ReactNode;
}

export function Input({ label, error, rightElement, style, ...props }: InputProps) {
  const [focused, setFocused] = useState(false);

  return (
    <View style={styles.wrapper}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View
        style={[
          styles.container,
          focused && styles.focused,
          !!error && styles.errorBorder,
        ]}
      >
        <TextInput
          style={[styles.input, style]}
          placeholderTextColor={colors.secondaryText}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          selectionColor={colors.primary}
          {...props}
        />
        {rightElement && <View style={styles.right}>{rightElement}</View>}
      </View>
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
  },
  label: {
    ...typography.small,
    color: colors.secondaryText,
    marginBottom: 4,
  },
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
    minHeight: 44,
  },
  focused: {
    borderColor: colors.borderLight,
  },
  errorBorder: {
    borderColor: colors.error,
  },
  input: {
    flex: 1,
    color: colors.primaryText,
    fontSize: 14,
    paddingVertical: 10,
  },
  right: {
    marginLeft: 8,
  },
  error: {
    ...typography.small,
    color: colors.error,
    marginTop: 4,
  },
});
