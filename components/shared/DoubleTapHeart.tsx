import React, { useCallback, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withTiming,
  withDelay,
  runOnJS,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

interface DoubleTapHeartProps {
  onDoubleTap: () => void;
  children: React.ReactNode;
}

export function DoubleTapHeart({ onDoubleTap, children }: DoubleTapHeartProps) {
  const scale = useSharedValue(0);
  const opacity = useSharedValue(0);

  const triggerAnimation = useCallback(() => {
    scale.value = withSequence(
      withTiming(1.2, { duration: 200 }),
      withTiming(1.0, { duration: 100 }),
    );
    opacity.value = withSequence(
      withTiming(1, { duration: 100 }),
      withDelay(600, withTiming(0, { duration: 300 })),
    );
  }, []);

  const handleDoubleTap = useCallback(() => {
    triggerAnimation();
    onDoubleTap();
  }, [triggerAnimation, onDoubleTap]);

  const doubleTap = Gesture.Tap()
    .numberOfTaps(2)
    .onEnd(() => {
      runOnJS(handleDoubleTap)();
    });

  const heartStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  return (
    <GestureDetector gesture={doubleTap}>
      <View style={styles.container}>
        {children}
        <Animated.View style={[styles.heart, heartStyle]} pointerEvents="none">
          <Svg width={80} height={80} viewBox="0 0 24 24">
            <Path
              d="M12 21.593c-5.63-5.539-11-10.297-11-14.402 0-3.791 3.068-5.191 5.281-5.191 1.312 0 4.151.501 5.719 4.457 1.59-3.968 4.464-4.447 5.726-4.447 2.54 0 5.274 1.621 5.274 5.181 0 4.069-5.136 8.625-11 14.402z"
              fill="white"
            />
          </Svg>
        </Animated.View>
      </View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  heart: {
    position: 'absolute',
    alignSelf: 'center',
    top: '50%',
    marginTop: -40,
  },
});
