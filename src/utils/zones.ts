import type { Zone } from '../types/physiology';
import {
  ZONE_NAMES,
  ZONE_COLORS as ZONE_COLOR_MAP,
  RUNNING_PACE_ZONE_FACTORS,
  SWIMMING_PACE_ZONE_FACTORS,
  POWER_ZONE_PERCENT_OF_FTP,
  HR_ZONE_PERCENT_OF_MAX,
} from '../constants/zones';

function zoneColor(zone: number): string {
  return ZONE_COLOR_MAP[`z${zone}` as keyof typeof ZONE_COLOR_MAP] ?? '#94A3B8';
}

function zoneName(zone: number): string {
  return ZONE_NAMES[`z${zone}` as keyof typeof ZONE_NAMES] ?? `Zone ${zone}`;
}

/**
 * Calculate running pace zones based on SV2 pace (seuil 2).
 * Pace zones are inverted: a higher factor means a slower (higher number) pace.
 * @param sv2Pace - SV2 pace in seconds per km
 * @returns Array of 7 zones with min/max in seconds per km
 */
export function calculateRunningPaceZones(sv2Pace: number): Zone[] {
  return RUNNING_PACE_ZONE_FACTORS.map(({ zone, minFactor, maxFactor }) => ({
    zone,
    name: zoneName(zone),
    // For pace: higher factor = slower pace = higher seconds value
    // min pace (fastest) uses minFactor, max pace (slowest) uses maxFactor
    min: Math.round(sv2Pace * minFactor),
    max: Math.round(sv2Pace * maxFactor),
    color: zoneColor(zone),
  }));
}

/**
 * Calculate cycling power zones based on FTP (Functional Threshold Power).
 * @param ftp - FTP in watts
 * @returns Array of 7 zones with min/max in watts
 */
export function calculatePowerZones(ftp: number): Zone[] {
  return POWER_ZONE_PERCENT_OF_FTP.map(({ zone, minPercent, maxPercent }) => ({
    zone,
    name: zoneName(zone),
    min: Math.round(ftp * (minPercent / 100)),
    max: Math.round(ftp * (maxPercent / 100)),
    color: zoneColor(zone),
  }));
}

/**
 * Calculate swimming pace zones based on CSS (Critical Swim Speed) pace.
 * Pace zones are inverted: a higher factor means a slower pace.
 * @param cssPace - CSS pace in seconds per 100m
 * @returns Array of 7 zones with min/max in seconds per 100m
 */
export function calculateSwimmingPaceZones(cssPace: number): Zone[] {
  return SWIMMING_PACE_ZONE_FACTORS.map(({ zone, minFactor, maxFactor }) => ({
    zone,
    name: zoneName(zone),
    min: Math.round(cssPace * minFactor),
    max: Math.round(cssPace * maxFactor),
    color: zoneColor(zone),
  }));
}

/**
 * Calculate heart rate zones based on HRmax with SV1 and SV2 anchoring.
 * SV1 (ventilatory threshold 1) anchors the Z2/Z3 boundary.
 * SV2 (ventilatory threshold 2) anchors the Z4/Z5 boundary.
 * @param hrMax - Maximum heart rate in bpm
 * @param sv1 - SV1 heart rate in bpm (first ventilatory threshold)
 * @param sv2 - SV2 heart rate in bpm (second ventilatory threshold)
 * @returns Array of 7 zones with min/max in bpm
 */
export function calculateHRZones(hrMax: number, sv1: number, sv2: number): Zone[] {
  // Use SV1 and SV2 to define zone boundaries more precisely
  // SV1 marks the top of Z2 / bottom of Z3
  // SV2 marks the top of Z4 / bottom of Z5
  const z1Min = Math.round(hrMax * 0.50);
  const z1Max = Math.round(hrMax * 0.60);
  const z2Min = z1Max;
  const z2Max = sv1;
  const z3Min = sv1;
  const z3Max = Math.round(sv1 + (sv2 - sv1) * 0.5);
  const z4Min = z3Max;
  const z4Max = sv2;
  const z5Min = sv2;
  const z5Max = Math.round(sv2 + (hrMax - sv2) * 0.5);
  const z6Min = z5Max;
  const z6Max = hrMax;
  const z7Min = hrMax;
  const z7Max = Math.round(hrMax * 1.10);

  const boundaries = [
    { zone: 1, min: z1Min, max: z1Max },
    { zone: 2, min: z2Min, max: z2Max },
    { zone: 3, min: z3Min, max: z3Max },
    { zone: 4, min: z4Min, max: z4Max },
    { zone: 5, min: z5Min, max: z5Max },
    { zone: 6, min: z6Min, max: z6Max },
    { zone: 7, min: z7Min, max: z7Max },
  ];

  return boundaries.map(({ zone, min, max }) => ({
    zone,
    name: zoneName(zone),
    min,
    max,
    color: zoneColor(zone),
  }));
}

/**
 * Fallback HR zones when SV1/SV2 are not available, using standard % of HRmax.
 * @param hrMax - Maximum heart rate in bpm
 * @returns Array of 7 zones with min/max in bpm
 */
export function calculateDefaultHRZones(hrMax: number): Zone[] {
  return HR_ZONE_PERCENT_OF_MAX.map(({ zone, minPercent, maxPercent }) => ({
    zone,
    name: zoneName(zone),
    min: Math.round(hrMax * (minPercent / 100)),
    max: Math.round(hrMax * (maxPercent / 100)),
    color: zoneColor(zone),
  }));
}
