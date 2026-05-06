import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { formatTimeAgo } from '@/lib/formatters';
import { colors, typography } from '@/lib/constants';

interface PostTimestampProps {
  date: string;
}

export function PostTimestamp({ date }: PostTimestampProps) {
  return <Text style={styles.text}>{formatTimeAgo(date)}</Text>;
}

const styles = StyleSheet.create({
  text: {
    ...typography.tiny,
    color: colors.secondaryText,
    paddingHorizontal: 12,
    marginBottom: 8,
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 0.3,
  },
});
