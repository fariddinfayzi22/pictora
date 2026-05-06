import React, { useState, useCallback } from 'react';
import { View, Dimensions, StyleSheet, ScrollView } from 'react-native';
import { Image } from 'expo-image';
import { DoubleTapHeart } from '@/components/shared/DoubleTapHeart';
import { colors } from '@/lib/constants';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

interface PostMediaProps {
  mediaUrls: string[];
  mediaTypes: string[];
  onDoubleTap?: () => void;
  onPageChange?: (page: number) => void;
}

export function PostMedia({ mediaUrls, mediaTypes, onDoubleTap, onPageChange }: PostMediaProps) {
  const [currentPage, setCurrentPage] = useState(0);
  const isCarousel = mediaUrls.length > 1;

  const handleScroll = useCallback(
    (e: any) => {
      const page = Math.round(e.nativeEvent.contentOffset.x / SCREEN_WIDTH);
      if (page !== currentPage) {
        setCurrentPage(page);
        onPageChange?.(page);
      }
    },
    [currentPage, onPageChange]
  );

  const mediaContent = isCarousel ? (
    <ScrollView
      horizontal
      pagingEnabled
      showsHorizontalScrollIndicator={false}
      onScroll={handleScroll}
      scrollEventThrottle={16}
    >
      {mediaUrls.map((url, i) => (
        <Image
          key={i}
          source={{ uri: url }}
          style={{ width: SCREEN_WIDTH, aspectRatio: 1 }}
          contentFit="cover"
          transition={200}
        />
      ))}
    </ScrollView>
  ) : (
    <Image
      source={{ uri: mediaUrls[0] }}
      style={{ width: SCREEN_WIDTH, aspectRatio: 1 }}
      contentFit="cover"
      transition={200}
    />
  );

  return (
    <View>
      <DoubleTapHeart onDoubleTap={onDoubleTap ?? (() => {})}>
        {mediaContent}
      </DoubleTapHeart>
      {isCarousel && (
        <View style={styles.dots}>
          {mediaUrls.map((_, i) => (
            <View
              key={i}
              style={[styles.dot, i === currentPage && styles.dotActive]}
            />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  dots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 4,
    paddingTop: 8,
    position: 'absolute',
    bottom: 8,
    left: 0,
    right: 0,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(255,255,255,0.5)',
  },
  dotActive: {
    backgroundColor: colors.primary,
  },
});
