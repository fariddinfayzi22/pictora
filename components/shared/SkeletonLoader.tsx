import React, { useEffect } from 'react';
import { View, StyleSheet } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  interpolate,
} from 'react-native-reanimated';
import { colors } from '@/lib/constants';

interface SkeletonProps {
  width?: number | string;
  height?: number;
  borderRadius?: number;
  style?: object;
}

export function Skeleton({ width = '100%', height = 16, borderRadius = 4, style }: SkeletonProps) {
  const shimmer = useSharedValue(0);

  useEffect(() => {
    shimmer.value = withRepeat(withTiming(1, { duration: 1000 }), -1, true);
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    opacity: interpolate(shimmer.value, [0, 1], [0.3, 0.7]),
  }));

  return (
    <Animated.View
      style={[
        { width: width as any, height, borderRadius, backgroundColor: colors.border },
        animStyle,
        style,
      ]}
    />
  );
}

export function PostSkeleton() {
  return (
    <View style={styles.post}>
      <View style={styles.header}>
        <Skeleton width={36} height={36} borderRadius={18} />
        <View style={styles.headerText}>
          <Skeleton width={120} height={12} />
          <Skeleton width={80} height={10} style={{ marginTop: 4 }} />
        </View>
      </View>
      <Skeleton width="100%" height={400} borderRadius={0} />
      <View style={styles.actions}>
        <Skeleton width={80} height={24} />
        <Skeleton width={60} height={24} />
      </View>
      <View style={styles.body}>
        <Skeleton width={200} height={12} />
        <Skeleton width="100%" height={12} style={{ marginTop: 6 }} />
        <Skeleton width="80%" height={12} style={{ marginTop: 6 }} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  post: {
    backgroundColor: colors.surface,
    marginBottom: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    gap: 10,
  },
  headerText: {
    flex: 1,
    gap: 4,
  },
  actions: {
    flexDirection: 'row',
    gap: 16,
    padding: 12,
  },
  body: {
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
});
