import React from 'react';
import { Pressable, Text, StyleSheet } from 'react-native';
import { colors, typography } from '@/lib/constants';

type FollowStatus = 'not_following' | 'following' | 'pending' | 'self';

interface FollowButtonProps {
  status: FollowStatus;
  onPress: () => void;
  small?: boolean;
}

export function FollowButton({ status, onPress, small = false }: FollowButtonProps) {
  if (status === 'self') return null;

  const config = {
    not_following: { label: 'Follow', bg: colors.primary, textColor: colors.primaryText },
    following: { label: 'Following', bg: colors.border, textColor: colors.primaryText },
    pending: { label: 'Requested', bg: colors.border, textColor: colors.primaryText },
  }[status];

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: config.bg },
        small && styles.small,
        pressed && styles.pressed,
      ]}
    >
      <Text style={[styles.text, { color: config.textColor }, small && styles.smallText]}>
        {config.label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: 7,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  small: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 6,
  },
  pressed: {
    opacity: 0.85,
  },
  text: {
    ...typography.button,
  },
  smallText: {
    fontSize: 12,
  },
});
