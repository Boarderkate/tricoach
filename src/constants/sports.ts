import type { SportType } from '../types/database';
import type { ZoneType } from '../types/zones';

export interface SportConfig {
  key: SportType;
  label: string;
  icon: string;
  color: {
    primary: string;
    light: string;
    dark: string;
    bg: string;
  };
  availableZoneTypes: ZoneType[];
  defaultZoneType: ZoneType;
  distanceUnit: string;
  paceUnit: string;
}

export const SPORTS: Record<SportType, SportConfig> = {
  swimming: {
    key: 'swimming',
    label: 'Natation',
    icon: 'Waves',
    color: {
      primary: '#06B6D4',
      light: '#67E8F9',
      dark: '#0891B2',
      bg: '#ECFEFF',
    },
    availableZoneTypes: ['pace', 'hr'],
    defaultZoneType: 'pace',
    distanceUnit: 'm',
    paceUnit: '/100m',
  },
  cycling: {
    key: 'cycling',
    label: 'Cyclisme',
    icon: 'Bike',
    color: {
      primary: '#F59E0B',
      light: '#FCD34D',
      dark: '#D97706',
      bg: '#FFFBEB',
    },
    availableZoneTypes: ['power', 'hr'],
    defaultZoneType: 'power',
    distanceUnit: 'km',
    paceUnit: 'W',
  },
  running: {
    key: 'running',
    label: 'Course à pied',
    icon: 'Footprints',
    color: {
      primary: '#10B981',
      light: '#6EE7B7',
      dark: '#059669',
      bg: '#ECFDF5',
    },
    availableZoneTypes: ['pace', 'hr'],
    defaultZoneType: 'pace',
    distanceUnit: 'km',
    paceUnit: '/km',
  },
} as const;

export const SPORT_LIST: SportType[] = ['swimming', 'cycling', 'running'];
