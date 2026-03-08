import type {
  SportType,
  SegmentTargetType,
  SegmentTag,
  SegmentDurationType,
  WorkoutSegment,
  IntensityLevel,
} from './database';

export interface BuilderSegment extends WorkoutSegment {
  isExpanded: boolean;
  isDragging: boolean;
  /** Temporary client-side ID for segments not yet persisted */
  tempId: string;
}

export interface WorkoutBuilderState {
  segments: BuilderSegment[];
  sport: SportType;
  name: string;
  description: string;
  targetType: SegmentTargetType;
  intensity: IntensityLevel;
  isDirty: boolean;
  selectedSegmentIndex: number | null;
}

export interface SegmentFormValues {
  tag: SegmentTag;
  name: string;
  description: string;
  durationType: SegmentDurationType;
  durationValue: number;
  targetType: SegmentTargetType;
  targetValue: number | null;
  repeatCount: number;
  repeatGroup: string | null;
}

export interface WorkoutSummary {
  totalDurationSeconds: number;
  totalDistanceMeters: number;
  segmentCount: number;
  sport: SportType;
  intensity: IntensityLevel;
}
