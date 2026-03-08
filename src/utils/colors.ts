import type { SportType, IntensityLevel } from '../types/database';
import { SPORT_COLORS, ZONE_COLORS, INTENSITY_COLORS } from '../constants/theme';

export interface SportColorSet {
  primary: string;
  light: string;
  dark: string;
  bg: string;
}

/**
 * Get the color set for a given sport.
 */
export function getSportColor(sport: SportType): SportColorSet {
  return SPORT_COLORS[sport];
}

/**
 * Get the color for a given zone number (1-7).
 */
export function getZoneColor(zone: number): string {
  const key = `z${zone}` as keyof typeof ZONE_COLORS;
  return ZONE_COLORS[key] ?? '#94A3B8';
}

/**
 * Get the color for a given intensity level.
 */
export function getIntensityColor(level: IntensityLevel): string {
  return INTENSITY_COLORS[level];
}

/**
 * Get a zone color with optional opacity (returns rgba string).
 */
export function getZoneColorWithOpacity(zone: number, opacity: number): string {
  const hex = getZoneColor(zone);
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  return `rgba(${r}, ${g}, ${b}, ${opacity})`;
}
