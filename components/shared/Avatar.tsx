import React from 'react';
import { View, StyleSheet, Pressable } from 'react-native';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '@/lib/constants';

interface AvatarProps {
  uri?: string | null;
  size?: number;
  hasStory?: boolean;
  hasUnseenStory?: boolean;
  onPress?: () => void;
}

export function Avatar({
  uri,
  size = 32,
  hasStory = false,
  hasUnseenStory = false,
  onPress,
}: AvatarProps) {
  const ringGap = 2;
  const ringWidth = 2;
  const containerSize = hasStory ? size + (ringGap + ringWidth) * 2 : size;

  const content = (
    <View style={[styles.container, { width: containerSize, height: containerSize }]}>
      {hasStory && (
        <LinearGradient
          colors={
            hasUnseenStory
              ? (colors.storyRing as any)
              : ['#535353', '#535353']
          }
          style={[
            styles.ring,
            {
              width: containerSize,
              height: containerSize,
              borderRadius: containerSize / 2,
            },
          ]}
          start={{ x: 0.1, y: 0.9 }}
          end={{ x: 0.9, y: 0.1 }}
        />
      )}
      <Image
        source={uri ? { uri } : require('@/assets/default-avatar.png')}
        style={[
          styles.image,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
          },
        ]}
        contentFit="cover"
        transition={150}
      />
    </View>
  );

  if (onPress) {
    return (
      <Pressable onPress={onPress} style={{ width: containerSize, height: containerSize }}>
        {content}
      </Pressable>
    );
  }

  return content;
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  ring: {
    position: 'absolute',
  },
  image: {
    backgroundColor: colors.border,
  },
});
