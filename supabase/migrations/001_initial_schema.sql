-- ============================================================
-- TriCoach: Initial Database Schema
-- ============================================================

-- ---------------------- ENUMS ----------------------

CREATE TYPE user_role AS ENUM ('coach', 'athlete');
CREATE TYPE sport_type AS ENUM ('swimming', 'cycling', 'running');
CREATE TYPE workout_status AS ENUM ('upcoming', 'completed', 'skipped', 'in_progress');
CREATE TYPE segment_target_type AS ENUM ('pace_zone', 'hr_zone', 'power_zone', 'fixed_pace', 'fixed_power', 'free');
CREATE TYPE segment_duration_type AS ENUM ('distance', 'time');
CREATE TYPE segment_tag AS ENUM ('warmup', 'main', 'recovery', 'cooldown', 'race', 'threshold', 'interval', 'endurance');
CREATE TYPE intensity_level AS ENUM ('easy', 'moderate', 'hard', 'very_hard', 'max');

-- ---------------------- TABLES ----------------------

-- profiles
CREATE TABLE profiles (
  id          UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role        user_role NOT NULL,
  first_name  TEXT NOT NULL,
  last_name   TEXT NOT NULL,
  avatar_url  TEXT,
  date_of_birth DATE,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- coach ↔ athlete relationships
CREATE TABLE coach_athletes (
  id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  coach_id    UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  athlete_id  UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  status      TEXT NOT NULL DEFAULT 'active',
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at  TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (coach_id, athlete_id)
);

-- physiology: swimming
CREATE TABLE physiology_swimming (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  athlete_id     UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  hr_max         INTEGER,
  sv1_hr         INTEGER,
  sv2_hr         INTEGER,
  css_pace_100m  INTEGER,          -- seconds per 100 m
  hr_zones       JSONB,
  pace_zones     JSONB,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at     TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (athlete_id)
);

-- physiology: cycling
CREATE TABLE physiology_cycling (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  athlete_id   UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  hr_max       INTEGER,
  sv1_hr       INTEGER,
  sv2_hr       INTEGER,
  ftp          INTEGER,            -- watts
  hr_zones     JSONB,
  power_zones  JSONB,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (athlete_id)
);

-- physiology: running
CREATE TABLE physiology_running (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  athlete_id   UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  hr_max       INTEGER,
  sv1_hr       INTEGER,
  sv1_pace     INTEGER,            -- seconds per km
  sv2_hr       INTEGER,
  sv2_pace     INTEGER,            -- seconds per km
  ftp_pace     INTEGER,            -- seconds per km
  hr_zones     JSONB,
  pace_zones   JSONB,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (athlete_id)
);

-- workout templates
CREATE TABLE workout_templates (
  id                     UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  coach_id               UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  name                   TEXT NOT NULL,
  sport                  sport_type NOT NULL,
  description            TEXT,
  estimated_duration_min INTEGER,
  estimated_distance_m   INTEGER,
  intensity              intensity_level,
  tags                   TEXT[],
  created_at             TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at             TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- workout segments (belong to a template, support repeat blocks via self-ref)
CREATE TABLE workout_segments (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id       UUID NOT NULL REFERENCES workout_templates(id) ON DELETE CASCADE,
  parent_repeat_id  UUID REFERENCES workout_segments(id) ON DELETE CASCADE,
  sort_order        INTEGER NOT NULL DEFAULT 0,
  is_repeat_block   BOOLEAN NOT NULL DEFAULT false,
  repeat_count      INTEGER,
  target_type       segment_target_type,
  target_zone       INTEGER,
  target_pace       INTEGER,           -- seconds per km / 100 m
  target_power      INTEGER,           -- watts
  target_hr_min     INTEGER,
  target_hr_max     INTEGER,
  duration_type     segment_duration_type,
  duration_seconds  INTEGER,
  distance_meters   INTEGER,
  tag               segment_tag,
  label             TEXT,
  notes             TEXT,
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- assigned workouts
CREATE TABLE assigned_workouts (
  id                  UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  template_id         UUID REFERENCES workout_templates(id) ON DELETE SET NULL,
  coach_id            UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  athlete_id          UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  scheduled_date      DATE NOT NULL,
  scheduled_time      TIME,
  status              workout_status NOT NULL DEFAULT 'upcoming',
  completed_at        TIMESTAMPTZ,
  actual_duration_min INTEGER,
  actual_distance_m   INTEGER,
  actual_avg_hr       INTEGER,
  actual_avg_power    INTEGER,
  actual_avg_pace     INTEGER,
  coach_notes         TEXT,
  athlete_feedback    TEXT,
  rpe                 INTEGER CHECK (rpe >= 1 AND rpe <= 10),
  segments_snapshot   JSONB,
  created_at          TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- race goals
CREATE TABLE race_goals (
  id                 UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  athlete_id         UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  coach_id           UUID REFERENCES profiles(id) ON DELETE SET NULL,
  name               TEXT NOT NULL,
  race_date          DATE NOT NULL,
  race_type          sport_type NOT NULL,
  target_time_seconds INTEGER,
  priority           INTEGER CHECK (priority >= 1 AND priority <= 3),
  preparation_weeks  INTEGER,
  notes              TEXT,
  created_at         TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- connected apps (Garmin, Strava, etc.)
CREATE TABLE connected_apps (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  provider         TEXT NOT NULL,
  access_token     TEXT,
  refresh_token    TEXT,
  token_expires_at TIMESTAMPTZ,
  external_user_id TEXT,
  is_active        BOOLEAN NOT NULL DEFAULT true,
  created_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at       TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, provider)
);

-- ---------------------- INDEXES ----------------------

-- coach_athletes
CREATE INDEX idx_coach_athletes_coach_id   ON coach_athletes(coach_id);
CREATE INDEX idx_coach_athletes_athlete_id ON coach_athletes(athlete_id);

-- physiology
CREATE INDEX idx_physiology_swimming_athlete ON physiology_swimming(athlete_id);
CREATE INDEX idx_physiology_cycling_athlete  ON physiology_cycling(athlete_id);
CREATE INDEX idx_physiology_running_athlete  ON physiology_running(athlete_id);

-- workout_templates
CREATE INDEX idx_workout_templates_coach_id ON workout_templates(coach_id);
CREATE INDEX idx_workout_templates_sport    ON workout_templates(sport);

-- workout_segments
CREATE INDEX idx_workout_segments_template_id      ON workout_segments(template_id);
CREATE INDEX idx_workout_segments_parent_repeat_id  ON workout_segments(parent_repeat_id);

-- assigned_workouts
CREATE INDEX idx_assigned_workouts_athlete_id      ON assigned_workouts(athlete_id);
CREATE INDEX idx_assigned_workouts_coach_id        ON assigned_workouts(coach_id);
CREATE INDEX idx_assigned_workouts_template_id     ON assigned_workouts(template_id);
CREATE INDEX idx_assigned_workouts_scheduled_date  ON assigned_workouts(scheduled_date);
CREATE INDEX idx_assigned_workouts_status          ON assigned_workouts(status);

-- race_goals
CREATE INDEX idx_race_goals_athlete_id ON race_goals(athlete_id);
CREATE INDEX idx_race_goals_coach_id   ON race_goals(coach_id);
CREATE INDEX idx_race_goals_race_date  ON race_goals(race_date);

-- connected_apps
CREATE INDEX idx_connected_apps_user_id ON connected_apps(user_id);
