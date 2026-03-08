import React, { useCallback } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  useColorScheme,
  View,
} from 'react-native';
import Animated, {
  useAnimatedStyle,
  withTiming,
  Easing,
} from 'react-native-reanimated';

interface Segment {
  label: string;
  value: string;
}

interface SegmentedControlProps {
  segments: Segment[];
  selectedValue: string;
  onValueChange: (value: string) => void;
  accessibilityLabel?: string;
}

export function SegmentedControl({
  segments,
  selectedValue,
  onValueChange,
  accessibilityLabel,
}: SegmentedControlProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const selectedIndex = segments.findIndex((s) => s.value === selectedValue);

  const indicatorStyle = useAnimatedStyle(() => ({
    left: withTiming(`${(selectedIndex / segments.length) * 100}%`, {
      duration: 250,
      easing: Easing.out(Easing.cubic),
    }),
    width: `${100 / segments.length}%`,
  }));

  const handlePress = useCallback(
    (value: string) => {
      onValueChange(value);
    },
    [onValueChange],
  );

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: isDark ? '#2C2C2E' : '#F1F5F9' },
      ]}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="tablist"
    >
      <Animated.View
        style={[
          styles.indicator,
          {
            backgroundColor: isDark ? '#48484A' : '#FFFFFF',
            shadowColor: isDark ? 'transparent' : '#000',
          },
          indicatorStyle,
        ]}
      />
      {segments.map((segment) => {
        const isSelected = segment.value === selectedValue;
        return (
          <Pressable
            key={segment.value}
            onPress={() => handlePress(segment.value)}
            style={styles.segment}
            accessibilityLabel={segment.label}
            accessibilityRole="tab"
            accessibilityState={{ selected: isSelected }}
          >
            <Text
              style={[
                styles.label,
                {
                  color: isSelected
                    ? (isDark ? '#FFFFFF' : '#1C1C1E')
                    : (isDark ? '#8E8E93' : '#64748B'),
                },
              ]}
            >
              {segment.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    borderRadius: 8,
    padding: 2,
    position: 'relative',
  },
  indicator: {
    position: 'absolute',
    top: 2,
    bottom: 2,
    borderRadius: 7,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  segment: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    zIndex: 1,
  },
  label: {
    fontFamily: 'PlusJakartaSans-Bold',
    fontSize: 13,
  },
});
