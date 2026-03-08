import React from 'react';
import { StyleSheet, Text, useColorScheme, View, type ViewStyle } from 'react-native';
import type { SportType } from '../../types/database';

const SPORT_COLORS: Record<SportType, string> = {
  swimming: '#0EA5E9',
  cycling: '#22C55E',
  running: '#F97316',
};

const ZONE_COLORS: Record<number, string> = {
  1: '#94A3B8',
  2: '#3B82F6',
  3: '#22C55E',
  4: '#EAB308',
  5: '#F97316',
  6: '#EF4444',
  7: '#7C3AED',
};

type BadgeVariant =
  | { type: 'sport'; sport: SportType }
  | { type: 'zone'; zone: number }
  | { type: 'custom'; color: string };

interface BadgeProps {
  label: string;
  variant: BadgeVariant;
  style?: ViewStyle;
}

function resolveColor(variant: BadgeVariant): string {
  switch (variant.type) {
    case 'sport':
      return SPORT_COLORS[variant.sport];
    case 'zone':
      return ZONE_COLORS[variant.zone] ?? '#94A3B8';
    case 'custom':
      return variant.color;
  }
}

export function Badge({ label, variant, style }: BadgeProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const bgColor = resolveColor(variant);

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: bgColor + (isDark ? '33' : '1A') },
        style,
      ]}
    >
      <Text style={[styles.label, { color: bgColor }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
    alignSelf: 'flex-start',
  },
  label: {
    fontFamily: 'PlusJakartaSans-Bold',
    fontSize: 12,
    lineHeight: 16,
  },
});
