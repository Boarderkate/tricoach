import type { SportType } from './database';
import type { Zone } from './physiology';

export type ZoneType = 'hr' | 'pace' | 'power';

export interface ZoneConfig {
  sport: SportType;
  availableTypes: ZoneType[];
  defaultType: ZoneType;
  zones: Zone[];
}

export interface ZoneDefinition {
  zone: number;
  name: string;
  minPercent: number;
  maxPercent: number;
  color: string;
}

export interface SportZoneConfigs {
  swimming: ZoneConfig;
  cycling: ZoneConfig;
  running: ZoneConfig;
}
