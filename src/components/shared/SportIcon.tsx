import React from 'react';
import { Waves, Bike, Footprints } from 'lucide-react-native';
import type { SportType } from '../../types/database';

const SPORT_COLORS: Record<SportType, string> = {
  swimming: '#0EA5E9',
  cycling: '#22C55E',
  running: '#F97316',
};

const SPORT_ICONS = {
  swimming: Waves,
  cycling: Bike,
  running: Footprints,
} as const;

interface SportIconProps {
  sport: SportType;
  size?: number;
  color?: string;
}

export function SportIcon({ sport, size = 20, color }: SportIconProps) {
  const IconComponent = SPORT_ICONS[sport];
  const iconColor = color ?? SPORT_COLORS[sport];

  return (
    <IconComponent
      size={size}
      color={iconColor}
      accessibilityLabel={`${sport} icon`}
    />
  );
}
