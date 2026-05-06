import React, { useState } from 'react';
import { View, StyleSheet } from 'react-native';
import { Image, ImageProps } from 'expo-image';
import { colors } from '@/lib/constants';

interface SafeImageProps extends Omit<ImageProps, 'source'> {
  uri?: string | null;
  fallback?: string;
}

export function SafeImage({ uri, fallback, style, ...props }: SafeImageProps) {
  const [errored, setErrored] = useState(false);

  const source = errored || !uri
    ? (fallback ? { uri: fallback } : require('@/assets/placeholder.png'))
    : { uri };

  return (
    <Image
      source={source}
      onError={() => setErrored(true)}
      style={[styles.image, style]}
      {...props}
    />
  );
}

const styles = StyleSheet.create({
  image: {
    backgroundColor: colors.border,
  },
});
