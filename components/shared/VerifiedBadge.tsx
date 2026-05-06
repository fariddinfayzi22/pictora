import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';
import { colors } from '@/lib/constants';

interface VerifiedBadgeProps {
  size?: number;
}

export function VerifiedBadge({ size = 12 }: VerifiedBadgeProps) {
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} viewBox="0 0 12 12">
        <Circle cx="6" cy="6" r="6" fill={colors.verified} />
        <Path
          d="M3.5 6L5.2 7.7L8.5 4.3"
          stroke="white"
          strokeWidth="1.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </Svg>
    </View>
  );
}
