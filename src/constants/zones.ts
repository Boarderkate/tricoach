import type { ZoneDefinition } from '../types/zones';

export const ZONE_COLORS: Record<string, string> = {
  z1: '#94A3B8', // Gris - Récupération
  z2: '#3B82F6', // Bleu - Endurance fondamentale
  z3: '#22C55E', // Vert - Endurance active
  z4: '#F59E0B', // Jaune - Tempo / Seuil 1
  z5: '#F97316', // Orange - Seuil 2
  z6: '#EF4444', // Rouge - VO2max
  z7: '#7C3AED', // Violet - Anaérobie
};

export const ZONE_NAMES: Record<string, string> = {
  z1: 'Récupération',
  z2: 'Endurance fondamentale',
  z3: 'Endurance active',
  z4: 'Tempo',
  z5: 'Seuil',
  z6: 'VO2max',
  z7: 'Anaérobie',
};

export const DEFAULT_ZONE_DEFINITIONS: ZoneDefinition[] = [
  { zone: 1, name: 'Récupération', minPercent: 0, maxPercent: 60, color: ZONE_COLORS.z1 },
  { zone: 2, name: 'Endurance fondamentale', minPercent: 60, maxPercent: 70, color: ZONE_COLORS.z2 },
  { zone: 3, name: 'Endurance active', minPercent: 70, maxPercent: 80, color: ZONE_COLORS.z3 },
  { zone: 4, name: 'Tempo', minPercent: 80, maxPercent: 88, color: ZONE_COLORS.z4 },
  { zone: 5, name: 'Seuil', minPercent: 88, maxPercent: 95, color: ZONE_COLORS.z5 },
  { zone: 6, name: 'VO2max', minPercent: 95, maxPercent: 105, color: ZONE_COLORS.z6 },
  { zone: 7, name: 'Anaérobie', minPercent: 105, maxPercent: 150, color: ZONE_COLORS.z7 },
];

/** HR zone percentages relative to HRmax, adjusted by SV1 and SV2 */
export const HR_ZONE_PERCENT_OF_MAX: Array<{ zone: number; minPercent: number; maxPercent: number }> = [
  { zone: 1, minPercent: 50, maxPercent: 60 },
  { zone: 2, minPercent: 60, maxPercent: 70 },
  { zone: 3, minPercent: 70, maxPercent: 80 },
  { zone: 4, minPercent: 80, maxPercent: 88 },
  { zone: 5, minPercent: 88, maxPercent: 95 },
  { zone: 6, minPercent: 95, maxPercent: 100 },
  { zone: 7, minPercent: 100, maxPercent: 110 },
];

/** Running pace zones as percentage of SV2 pace (lower % = faster pace) */
export const RUNNING_PACE_ZONE_FACTORS: Array<{ zone: number; minFactor: number; maxFactor: number }> = [
  { zone: 1, minFactor: 1.30, maxFactor: 1.50 },
  { zone: 2, minFactor: 1.15, maxFactor: 1.30 },
  { zone: 3, minFactor: 1.05, maxFactor: 1.15 },
  { zone: 4, minFactor: 0.97, maxFactor: 1.05 },
  { zone: 5, minFactor: 0.92, maxFactor: 0.97 },
  { zone: 6, minFactor: 0.85, maxFactor: 0.92 },
  { zone: 7, minFactor: 0.75, maxFactor: 0.85 },
];

/** Swimming pace zones as percentage of CSS pace (lower % = faster pace) */
export const SWIMMING_PACE_ZONE_FACTORS: Array<{ zone: number; minFactor: number; maxFactor: number }> = [
  { zone: 1, minFactor: 1.25, maxFactor: 1.45 },
  { zone: 2, minFactor: 1.12, maxFactor: 1.25 },
  { zone: 3, minFactor: 1.04, maxFactor: 1.12 },
  { zone: 4, minFactor: 0.98, maxFactor: 1.04 },
  { zone: 5, minFactor: 0.93, maxFactor: 0.98 },
  { zone: 6, minFactor: 0.87, maxFactor: 0.93 },
  { zone: 7, minFactor: 0.80, maxFactor: 0.87 },
];

/** Power zones as percentage of FTP */
export const POWER_ZONE_PERCENT_OF_FTP: Array<{ zone: number; minPercent: number; maxPercent: number }> = [
  { zone: 1, minPercent: 0, maxPercent: 55 },
  { zone: 2, minPercent: 55, maxPercent: 75 },
  { zone: 3, minPercent: 75, maxPercent: 90 },
  { zone: 4, minPercent: 90, maxPercent: 105 },
  { zone: 5, minPercent: 105, maxPercent: 120 },
  { zone: 6, minPercent: 120, maxPercent: 150 },
  { zone: 7, minPercent: 150, maxPercent: 200 },
];
