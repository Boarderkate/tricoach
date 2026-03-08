import React from 'react';
import {
  Pressable,
  StyleSheet,
  useColorScheme,
  View,
  type ViewStyle,
} from 'react-native';
import type { SportType } from '../../types/database';

const SPORT_COLORS: Record<SportType, string> = {
  swimming: '#0EA5E9',
  cycling: '#22C55E',
  running: '#F97316',
};

interface CardProps {
  children: React.ReactNode;
  onPress?: () => void;
  sport?: SportType;
  style?: ViewStyle;
  accessibilityLabel?: string;
}

export function Card({
  children,
  onPress,
  sport,
  style,
  accessibilityLabel,
}: CardProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const containerStyle: ViewStyle[] = [
    styles.card,
    {
      backgroundColor: isDark ? '#1C1C1E' : '#FFFFFF',
      shadowColor: isDark ? '#000' : '#000',
    },
    sport ? { borderLeftWidth: 4, borderLeftColor: SPORT_COLORS[sport] } : {},
    style ?? {},
  ];

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityLabel={accessibilityLabel}
        accessibilityRole="button"
        style={({ pressed }) => [
          ...containerStyle,
          pressed && styles.pressed,
        ]}
      >
        {children}
      </Pressable>
    );
  }

  return (
    <View style={containerStyle} accessibilityLabel={accessibilityLabel}>
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  pressed: {
    opacity: 0.92,
  },
});
