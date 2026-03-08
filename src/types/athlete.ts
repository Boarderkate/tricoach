import type { Profile, SportType } from './database';

export interface SportStats {
  distanceMeters: number;
  durationMinutes: number;
  workoutCount: number;
}

export interface WeekStats {
  swimming: SportStats;
  cycling: SportStats;
  running: SportStats;
  weekStart: string;
  weekEnd: string;
}

export interface AthleteWithStats extends Profile {
  completedWorkouts: number;
  totalWorkouts: number;
  totalHours: number;
  compliance: number; // percentage 0-100
  currentWeek: WeekStats;
  sportBreakdown: Record<SportType, SportStats>;
}

export interface AthleteListItem {
  id: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  compliance: number;
  upcomingWorkouts: number;
  lastActivity: string | null;
}
