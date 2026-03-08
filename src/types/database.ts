// Supabase-generated-style type definitions for TriCoach database schema

export type UserRole = 'coach' | 'athlete';
export type SportType = 'swimming' | 'cycling' | 'running';
export type WorkoutStatus = 'upcoming' | 'completed' | 'skipped' | 'in_progress';
export type SegmentTargetType = 'pace_zone' | 'hr_zone' | 'power_zone' | 'fixed_pace' | 'fixed_power' | 'free';
export type SegmentDurationType = 'distance' | 'time';
export type SegmentTag = 'warmup' | 'main' | 'recovery' | 'cooldown' | 'race' | 'threshold' | 'interval' | 'endurance';
export type IntensityLevel = 'easy' | 'moderate' | 'hard' | 'very_hard' | 'max';

export interface Profile {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  role: UserRole;
  avatar_url: string | null;
  date_of_birth: string | null;
  created_at: string;
  updated_at: string;
}

export interface CoachAthlete {
  id: string;
  coach_id: string;
  athlete_id: string;
  status: 'pending' | 'active' | 'inactive';
  created_at: string;
  updated_at: string;
}

export interface PhysiologySwimming {
  id: string;
  athlete_id: string;
  css_pace: number; // seconds per 100m
  css_date: string | null;
  hr_max: number | null;
  sv1_hr: number | null;
  sv2_hr: number | null;
  created_at: string;
  updated_at: string;
}

export interface PhysiologyCycling {
  id: string;
  athlete_id: string;
  ftp: number; // watts
  ftp_date: string | null;
  hr_max: number | null;
  sv1_hr: number | null;
  sv2_hr: number | null;
  sv1_power: number | null;
  sv2_power: number | null;
  created_at: string;
  updated_at: string;
}

export interface PhysiologyRunning {
  id: string;
  athlete_id: string;
  sv2_pace: number; // seconds per km
  sv2_date: string | null;
  hr_max: number | null;
  sv1_hr: number | null;
  sv2_hr: number | null;
  vma: number | null; // km/h
  created_at: string;
  updated_at: string;
}

export interface WorkoutTemplate {
  id: string;
  coach_id: string;
  sport: SportType;
  name: string;
  description: string | null;
  intensity: IntensityLevel;
  estimated_duration_minutes: number | null;
  estimated_distance_meters: number | null;
  created_at: string;
  updated_at: string;
}

export interface WorkoutSegment {
  id: string;
  workout_id: string;
  order_index: number;
  tag: SegmentTag;
  name: string;
  description: string | null;
  duration_type: SegmentDurationType;
  duration_value: number; // meters or seconds
  target_type: SegmentTargetType;
  target_value: number | null; // zone number, pace in s/km, or power in watts
  repeat_count: number;
  repeat_group: string | null;
  created_at: string;
  updated_at: string;
}

export interface AssignedWorkout {
  id: string;
  template_id: string;
  athlete_id: string;
  coach_id: string;
  scheduled_date: string;
  status: WorkoutStatus;
  completed_at: string | null;
  athlete_notes: string | null;
  coach_notes: string | null;
  actual_duration_minutes: number | null;
  actual_distance_meters: number | null;
  created_at: string;
  updated_at: string;
}

export interface RaceGoal {
  id: string;
  athlete_id: string;
  coach_id: string;
  name: string;
  race_date: string;
  distance_label: string; // e.g. "Ironman", "Olympic", "Sprint"
  swim_distance_meters: number;
  bike_distance_meters: number;
  run_distance_meters: number;
  target_time_seconds: number | null;
  priority: 'A' | 'B' | 'C';
  notes: string | null;
  created_at: string;
  updated_at: string;
}

export interface ConnectedApp {
  id: string;
  athlete_id: string;
  provider: 'strava' | 'garmin' | 'wahoo' | 'polar';
  access_token: string;
  refresh_token: string | null;
  token_expires_at: string | null;
  external_athlete_id: string | null;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// Supabase Database type structure
export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: Profile;
        Insert: Omit<Profile, 'created_at' | 'updated_at'>;
        Update: Partial<Omit<Profile, 'id' | 'created_at' | 'updated_at'>>;
      };
      coach_athletes: {
        Row: CoachAthlete;
        Insert: Omit<CoachAthlete, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<CoachAthlete, 'id' | 'created_at' | 'updated_at'>>;
      };
      physiology_swimming: {
        Row: PhysiologySwimming;
        Insert: Omit<PhysiologySwimming, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<PhysiologySwimming, 'id' | 'created_at' | 'updated_at'>>;
      };
      physiology_cycling: {
        Row: PhysiologyCycling;
        Insert: Omit<PhysiologyCycling, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<PhysiologyCycling, 'id' | 'created_at' | 'updated_at'>>;
      };
      physiology_running: {
        Row: PhysiologyRunning;
        Insert: Omit<PhysiologyRunning, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<PhysiologyRunning, 'id' | 'created_at' | 'updated_at'>>;
      };
      workout_templates: {
        Row: WorkoutTemplate;
        Insert: Omit<WorkoutTemplate, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<WorkoutTemplate, 'id' | 'created_at' | 'updated_at'>>;
      };
      workout_segments: {
        Row: WorkoutSegment;
        Insert: Omit<WorkoutSegment, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<WorkoutSegment, 'id' | 'created_at' | 'updated_at'>>;
      };
      assigned_workouts: {
        Row: AssignedWorkout;
        Insert: Omit<AssignedWorkout, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<AssignedWorkout, 'id' | 'created_at' | 'updated_at'>>;
      };
      race_goals: {
        Row: RaceGoal;
        Insert: Omit<RaceGoal, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<RaceGoal, 'id' | 'created_at' | 'updated_at'>>;
      };
      connected_apps: {
        Row: ConnectedApp;
        Insert: Omit<ConnectedApp, 'id' | 'created_at' | 'updated_at'>;
        Update: Partial<Omit<ConnectedApp, 'id' | 'created_at' | 'updated_at'>>;
      };
    };
    Enums: {
      user_role: UserRole;
      sport_type: SportType;
      workout_status: WorkoutStatus;
      segment_target_type: SegmentTargetType;
      segment_duration_type: SegmentDurationType;
      segment_tag: SegmentTag;
      intensity_level: IntensityLevel;
    };
  };
}
