import type {
  PhysiologySwimming,
  PhysiologyCycling,
  PhysiologyRunning,
  SportType,
} from './database';

export interface Zone {
  zone: number;
  name: string;
  min: number;
  max: number;
  color: string;
}

export type PhysiologyData =
  | { sport: 'swimming'; data: PhysiologySwimming }
  | { sport: 'cycling'; data: PhysiologyCycling }
  | { sport: 'running'; data: PhysiologyRunning };

export interface PhysiologyProfile {
  athleteId: string;
  swimming: PhysiologySwimming | null;
  cycling: PhysiologyCycling | null;
  running: PhysiologyRunning | null;
}

export interface ZoneSet {
  sport: SportType;
  type: 'hr' | 'pace' | 'power';
  zones: Zone[];
  referenceValue: number;
  referenceLabel: string;
  unit: string;
}
