import React, { useEffect } from 'react';
import { StyleSheet, useColorScheme, View, type ViewStyle } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';

interface ProgressBarProps {
  /** Progress value from 0 to 1 */
  progress: number;
  color?: string;
  height?: number;
  style?: ViewStyle;
  accessibilityLabel?: string;
}

export function ProgressBar({
  progress,
  color = '#3B82F6',
  height = 8,
  style,
  accessibilityLabel,
}: ProgressBarProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const animatedProgress = useSharedValue(0);

  const clampedProgress = Math.max(0, Math.min(1, progress));

  useEffect(() => {
    animatedProgress.value = withTiming(clampedProgress, {
      duration: 500,
      easing: Easing.out(Easing.cubic),
    });
  }, [clampedProgress, animatedProgress]);

  const fillStyle = useAnimatedStyle(() => ({
    width: `${animatedProgress.value * 100}%`,
  }));

  return (
    <View
      style={[
        styles.track,
        {
          height,
          borderRadius: height / 2,
          backgroundColor: isDark ? '#2C2C2E' : '#F1F5F9',
        },
        style,
      ]}
      accessibilityLabel={accessibilityLabel ?? `Progress: ${Math.round(clampedProgress * 100)}%`}
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clampedProgress * 100) }}
    >
      <Animated.View
        style={[
          styles.fill,
          {
            backgroundColor: color,
            borderRadius: height / 2,
            height,
          },
          fillStyle,
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    overflow: 'hidden',
  },
  fill: {
    position: 'absolute',
    left: 0,
    top: 0,
  },
});
