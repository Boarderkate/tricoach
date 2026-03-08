import type { WorkoutSegment, SegmentTag } from '../types/database';
import { getZoneColor } from './colors';
import { ZONE_COLORS } from '../constants/theme';

export interface ChartDataPoint {
  x: number;
  y: number;
  color: string;
  label: string;
}

/**
 * Map a zone number (1-7) to a normalized intensity value (0-100).
 */
export function normalizeIntensity(zone: number): number {
  const mapping: Record<number, number> = {
    1: 14,
    2: 29,
    3: 43,
    4: 57,
    5: 71,
    6: 86,
    7: 100,
  };
  return mapping[zone] ?? 0;
}

/**
 * Get intensity from target value based on target type.
 * For zone-based targets, the target value IS the zone.
 * For fixed targets, we estimate a zone equivalent.
 */
function getIntensityFromSegment(segment: WorkoutSegment): number {
  const { target_type, target_value } = segment;
  if (target_value === null) return normalizeIntensity(2); // default to Z2 for free

  switch (target_type) {
    case 'pace_zone':
    case 'hr_zone':
    case 'power_zone':
      return normalizeIntensity(Math.min(Math.max(Math.round(target_value), 1), 7));
    case 'fixed_pace':
    case 'fixed_power':
      // For fixed values, the target_value is already meaningful
      // Map to a mid-range intensity as a reasonable default
      return normalizeIntensity(4);
    case 'free':
    default:
      return normalizeIntensity(2);
  }
}

/**
 * Get the color for a segment based on its tag and target zone.
 */
function getSegmentColor(segment: WorkoutSegment): string {
  const { target_type, target_value, tag } = segment;

  // If we have a zone target, use zone color
  if (
    (target_type === 'pace_zone' || target_type === 'hr_zone' || target_type === 'power_zone') &&
    target_value !== null
  ) {
    return getZoneColor(Math.min(Math.max(Math.round(target_value), 1), 7));
  }

  // Fall back to tag-based colors
  const tagColors: Record<SegmentTag, string> = {
    warmup: ZONE_COLORS.z2,
    cooldown: ZONE_COLORS.z1,
    recovery: ZONE_COLORS.z1,
    endurance: ZONE_COLORS.z2,
    main: ZONE_COLORS.z4,
    threshold: ZONE_COLORS.z5,
    interval: ZONE_COLORS.z6,
    race: ZONE_COLORS.z7,
  };

  return tagColors[tag] ?? ZONE_COLORS.z3;
}

/**
 * Expand repeat groups into individual segments for charting.
 */
function expandRepeats(segments: WorkoutSegment[]): WorkoutSegment[] {
  const expanded: WorkoutSegment[] = [];
  let i = 0;

  while (i < segments.length) {
    const segment = segments[i];

    if (segment.repeat_group !== null && segment.repeat_count > 1) {
      // Collect all segments in this repeat group
      const groupId = segment.repeat_group;
      const groupSegments: WorkoutSegment[] = [];

      while (i < segments.length && segments[i].repeat_group === groupId) {
        groupSegments.push(segments[i]);
        i++;
      }

      // Expand the group repeat_count times
      const repeatCount = groupSegments[0].repeat_count;
      for (let r = 0; r < repeatCount; r++) {
        expanded.push(...groupSegments);
      }
    } else if (segment.repeat_count > 1 && segment.repeat_group === null) {
      // Single segment repeated
      for (let r = 0; r < segment.repeat_count; r++) {
        expanded.push(segment);
      }
      i++;
    } else {
      expanded.push(segment);
      i++;
    }
  }

  return expanded;
}

/**
 * Generate chart data points from workout segments.
 * Each segment becomes a rectangular block at its intensity level.
 *
 * @param segments - Ordered workout segments
 * @param repeatExpanded - If true, repeat groups are expanded into individual blocks
 * @returns Array of chart data points for visualization
 */
export function generateChartData(
  segments: WorkoutSegment[],
  repeatExpanded: boolean = true,
): ChartDataPoint[] {
  const processedSegments = repeatExpanded ? expandRepeats(segments) : segments;
  const points: ChartDataPoint[] = [];
  let currentX = 0;

  for (const segment of processedSegments) {
    const intensity = getIntensityFromSegment(segment);
    const color = getSegmentColor(segment);
    const width = segment.duration_value;
    const label = segment.name || segment.tag;

    // Start point of segment (at base)
    points.push({ x: currentX, y: 0, color, label });
    // Rise to intensity
    points.push({ x: currentX, y: intensity, color, label });
    // Hold at intensity for duration
    points.push({ x: currentX + width, y: intensity, color, label });
    // Drop back to base
    points.push({ x: currentX + width, y: 0, color, label });

    currentX += width;
  }

  return points;
}
