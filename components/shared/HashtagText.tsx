import React from 'react';
import { Text, Pressable, StyleSheet } from 'react-native';
import { router } from 'expo-router';
import { colors } from '@/lib/constants';

interface HashtagTextProps {
  text: string;
  style?: object;
  numberOfLines?: number;
}

export function HashtagText({ text, style, numberOfLines }: HashtagTextProps) {
  const parts = text.split(/(#\w+|@\w+)/g);

  return (
    <Text style={[styles.text, style]} numberOfLines={numberOfLines}>
      {parts.map((part, i) => {
        if (part.startsWith('#')) {
          return (
            <Text
              key={i}
              style={styles.hashtag}
              onPress={() => router.push(`/hashtag/${part.slice(1)}`)}
            >
              {part}
            </Text>
          );
        }
        if (part.startsWith('@')) {
          return (
            <Text
              key={i}
              style={styles.mention}
              onPress={() => router.push(`/user/${part.slice(1)}`)}
            >
              {part}
            </Text>
          );
        }
        return <Text key={i}>{part}</Text>;
      })}
    </Text>
  );
}

const styles = StyleSheet.create({
  text: {
    color: colors.primaryText,
    fontSize: 14,
    lineHeight: 18,
  },
  hashtag: {
    color: colors.primary,
    fontWeight: '500',
  },
  mention: {
    color: colors.primary,
    fontWeight: '500',
  },
});
