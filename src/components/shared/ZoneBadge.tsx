import React from 'react';
import { StyleSheet, Text, useColorScheme, View, type ViewStyle } from 'react-native';

const ZONE_COLORS: Record<number, string> = {
  1: '#94A3B8',
  2: '#3B82F6',
  3: '#22C55E',
  4: '#EAB308',
  5: '#F97316',
  6: '#EF4444',
  7: '#7C3AED',
};

const ZONE_NAMES: Record<number, string> = {
  1: 'Recovery',
  2: 'Endurance',
  3: 'Tempo',
  4: 'Threshold',
  5: 'VO2max',
  6: 'Anaerobic',
  7: 'Neuromuscular',
};

type ZoneBadgeVariant = 'compact' | 'expanded';

interface ZoneBadgeProps {
  zone: number;
  variant?: ZoneBadgeVariant;
  style?: ViewStyle;
}

export function ZoneBadge({ zone, variant = 'compact', style }: ZoneBadgeProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const clampedZone = Math.max(1, Math.min(7, zone));
  const bgColor = ZONE_COLORS[clampedZone];
  const zoneName = ZONE_NAMES[clampedZone];

  return (
    <View
      style={[
        styles.badge,
        { backgroundColor: bgColor + (isDark ? '33' : '1A') },
        style,
      ]}
      accessibilityLabel={`Zone ${clampedZone}${variant === 'expanded' ? ` ${zoneName}` : ''}`}
    >
      <Text style={[styles.zoneText, { color: bgColor }]}>
        Z{clampedZone}
      </Text>
      {variant === 'expanded' && (
        <Text style={[styles.nameText, { color: bgColor }]}>
          {zoneName}
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 3,
    alignSelf: 'flex-start',
    gap: 4,
  },
  zoneText: {
    fontFamily: 'JetBrainsMono-Regular',
    fontSize: 12,
    fontWeight: '700',
    lineHeight: 16,
  },
  nameText: {
    fontFamily: 'PlusJakartaSans-Regular',
    fontSize: 12,
    lineHeight: 16,
  },
});
