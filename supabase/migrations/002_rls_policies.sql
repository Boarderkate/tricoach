-- ============================================================
-- TriCoach: Row-Level Security Policies
-- ============================================================

-- Enable RLS on all tables
ALTER TABLE profiles             ENABLE ROW LEVEL SECURITY;
ALTER TABLE coach_athletes       ENABLE ROW LEVEL SECURITY;
ALTER TABLE physiology_swimming  ENABLE ROW LEVEL SECURITY;
ALTER TABLE physiology_cycling   ENABLE ROW LEVEL SECURITY;
ALTER TABLE physiology_running   ENABLE ROW LEVEL SECURITY;
ALTER TABLE workout_templates    ENABLE ROW LEVEL SECURITY;
ALTER TABLE workout_segments     ENABLE ROW LEVEL SECURITY;
ALTER TABLE assigned_workouts    ENABLE ROW LEVEL SECURITY;
ALTER TABLE race_goals           ENABLE ROW LEVEL SECURITY;
ALTER TABLE connected_apps       ENABLE ROW LEVEL SECURITY;

-- ====================== PROFILES ======================

-- Users can read their own profile
CREATE POLICY profiles_select_own ON profiles
  FOR SELECT USING (auth.uid() = id);

-- Coaches can see profiles of their athletes
CREATE POLICY profiles_select_coach_athletes ON profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM coach_athletes
      WHERE coach_athletes.coach_id = auth.uid()
        AND coach_athletes.athlete_id = profiles.id
        AND coach_athletes.status = 'active'
    )
  );

-- Athletes can see their coach's profile
CREATE POLICY profiles_select_athlete_coach ON profiles
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM coach_athletes
      WHERE coach_athletes.athlete_id = auth.uid()
        AND coach_athletes.coach_id = profiles.id
        AND coach_athletes.status = 'active'
    )
  );

-- Users can update their own profile
CREATE POLICY profiles_update_own ON profiles
  FOR UPDATE USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Users can insert their own profile (on signup)
CREATE POLICY profiles_insert_own ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- ====================== COACH_ATHLETES ======================

-- Coaches see relationships where they are the coach
CREATE POLICY coach_athletes_select_coach ON coach_athletes
  FOR SELECT USING (auth.uid() = coach_id);

-- Athletes see relationships where they are the athlete
CREATE POLICY coach_athletes_select_athlete ON coach_athletes
  FOR SELECT USING (auth.uid() = athlete_id);

-- Coaches can create relationships
CREATE POLICY coach_athletes_insert_coach ON coach_athletes
  FOR INSERT WITH CHECK (auth.uid() = coach_id);

-- Coaches can update their relationships
CREATE POLICY coach_athletes_update_coach ON coach_athletes
  FOR UPDATE USING (auth.uid() = coach_id)
  WITH CHECK (auth.uid() = coach_id);

-- Coaches can delete their relationships
CREATE POLICY coach_athletes_delete_coach ON coach_athletes
  FOR DELETE USING (auth.uid() = coach_id);

-- ====================== PHYSIOLOGY: SWIMMING ======================

-- Athletes see their own physiology
CREATE POLICY physiology_swimming_select_own ON physiology_swimming
  FOR SELECT USING (auth.uid() = athlete_id);

-- Coaches see their athletes' physiology
CREATE POLICY physiology_swimming_select_coach ON physiology_swimming
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM coach_athletes
      WHERE coach_athletes.coach_id = auth.uid()
        AND coach_athletes.athlete_id = physiology_swimming.athlete_id
        AND coach_athletes.status = 'active'
    )
  );

-- Athletes can manage their own physiology
CREATE POLICY physiology_swimming_insert_own ON physiology_swimming
  FOR INSERT WITH CHECK (auth.uid() = athlete_id);

CREATE POLICY physiology_swimming_update_own ON physiology_swimming
  FOR UPDATE USING (auth.uid() = athlete_id)
  WITH CHECK (auth.uid() = athlete_id);

-- Coaches can manage their athletes' physiology
CREATE POLICY physiology_swimming_insert_coach ON physiology_swimming
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM coach_athletes
      WHERE coach_athletes.coach_id = auth.uid()
        AND coach_athletes.athlete_id = physiology_swimming.athlete_id
        AND coach_athletes.status = 'active'
    )
  );

CREATE POLICY physiology_swimming_update_coach ON physiology_swimming
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM coach_athletes
      WHERE coach_athletes.coach_id = auth.uid()
        AND coach_athletes.athlete_id = physiology_swimming.athlete_id
        AND coach_athletes.status = 'active'
    )
  );

-- ====================== PHYSIOLOGY: CYCLING ======================

CREATE POLICY physiology_cycling_select_own ON physiology_cycling
  FOR SELECT USING (auth.uid() = athlete_id);

CREATE POLICY physiology_cycling_select_coach ON physiology_cycling
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM coach_athletes
      WHERE coach_athletes.coach_id = auth.uid()
        AND coach_athletes.athlete_id = physiology_cycling.athlete_id
        AND coach_athletes.status = 'active'
    )
  );

CREATE POLICY physiology_cycling_insert_own ON physiology_cycling
  FOR INSERT WITH CHECK (auth.uid() = athlete_id);

CREATE POLICY physiology_cycling_update_own ON physiology_cycling
  FOR UPDATE USING (auth.uid() = athlete_id)
  WITH CHECK (auth.uid() = athlete_id);

CREATE POLICY physiology_cycling_insert_coach ON physiology_cycling
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM coach_athletes
      WHERE coach_athletes.coach_id = auth.uid()
        AND coach_athletes.athlete_id = physiology_cycling.athlete_id
        AND coach_athletes.status = 'active'
    )
  );

CREATE POLICY physiology_cycling_update_coach ON physiology_cycling
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM coach_athletes
      WHERE coach_athletes.coach_id = auth.uid()
        AND coach_athletes.athlete_id = physiology_cycling.athlete_id
        AND coach_athletes.status = 'active'
    )
  );

-- ====================== PHYSIOLOGY: RUNNING ======================

CREATE POLICY physiology_running_select_own ON physiology_running
  FOR SELECT USING (auth.uid() = athlete_id);

CREATE POLICY physiology_running_select_coach ON physiology_running
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM coach_athletes
      WHERE coach_athletes.coach_id = auth.uid()
        AND coach_athletes.athlete_id = physiology_running.athlete_id
        AND coach_athletes.status = 'active'
    )
  );

CREATE POLICY physiology_running_insert_own ON physiology_running
  FOR INSERT WITH CHECK (auth.uid() = athlete_id);

CREATE POLICY physiology_running_update_own ON physiology_running
  FOR UPDATE USING (auth.uid() = athlete_id)
  WITH CHECK (auth.uid() = athlete_id);

CREATE POLICY physiology_running_insert_coach ON physiology_running
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM coach_athletes
      WHERE coach_athletes.coach_id = auth.uid()
        AND coach_athletes.athlete_id = physiology_running.athlete_id
        AND coach_athletes.status = 'active'
    )
  );

CREATE POLICY physiology_running_update_coach ON physiology_running
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM coach_athletes
      WHERE coach_athletes.coach_id = auth.uid()
        AND coach_athletes.athlete_id = physiology_running.athlete_id
        AND coach_athletes.status = 'active'
    )
  );

-- ====================== WORKOUT TEMPLATES ======================

-- Coaches can see their own templates
CREATE POLICY workout_templates_select_coach ON workout_templates
  FOR SELECT USING (auth.uid() = coach_id);

-- Athletes can see templates used in their assigned workouts
CREATE POLICY workout_templates_select_athlete ON workout_templates
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM assigned_workouts
      WHERE assigned_workouts.template_id = workout_templates.id
        AND assigned_workouts.athlete_id = auth.uid()
    )
  );

-- Coaches manage their own templates
CREATE POLICY workout_templates_insert_coach ON workout_templates
  FOR INSERT WITH CHECK (auth.uid() = coach_id);

CREATE POLICY workout_templates_update_coach ON workout_templates
  FOR UPDATE USING (auth.uid() = coach_id)
  WITH CHECK (auth.uid() = coach_id);

CREATE POLICY workout_templates_delete_coach ON workout_templates
  FOR DELETE USING (auth.uid() = coach_id);

-- ====================== WORKOUT SEGMENTS ======================

-- Visible to anyone who can see the parent template
CREATE POLICY workout_segments_select ON workout_segments
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM workout_templates
      WHERE workout_templates.id = workout_segments.template_id
        AND (
          workout_templates.coach_id = auth.uid()
          OR EXISTS (
            SELECT 1 FROM assigned_workouts
            WHERE assigned_workouts.template_id = workout_templates.id
              AND assigned_workouts.athlete_id = auth.uid()
          )
        )
    )
  );

-- Coaches manage segments on their own templates
CREATE POLICY workout_segments_insert_coach ON workout_segments
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM workout_templates
      WHERE workout_templates.id = workout_segments.template_id
        AND workout_templates.coach_id = auth.uid()
    )
  );

CREATE POLICY workout_segments_update_coach ON workout_segments
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM workout_templates
      WHERE workout_templates.id = workout_segments.template_id
        AND workout_templates.coach_id = auth.uid()
    )
  );

CREATE POLICY workout_segments_delete_coach ON workout_segments
  FOR DELETE USING (
    EXISTS (
      SELECT 1 FROM workout_templates
      WHERE workout_templates.id = workout_segments.template_id
        AND workout_templates.coach_id = auth.uid()
    )
  );

-- ====================== ASSIGNED WORKOUTS ======================

-- Athletes see their own assigned workouts
CREATE POLICY assigned_workouts_select_athlete ON assigned_workouts
  FOR SELECT USING (auth.uid() = athlete_id);

-- Coaches see workouts they assigned
CREATE POLICY assigned_workouts_select_coach ON assigned_workouts
  FOR SELECT USING (auth.uid() = coach_id);

-- Coaches create assigned workouts
CREATE POLICY assigned_workouts_insert_coach ON assigned_workouts
  FOR INSERT WITH CHECK (auth.uid() = coach_id);

-- Coaches can update their assigned workouts
CREATE POLICY assigned_workouts_update_coach ON assigned_workouts
  FOR UPDATE USING (auth.uid() = coach_id)
  WITH CHECK (auth.uid() = coach_id);

-- Athletes can update their own (feedback, rpe, status, actuals)
CREATE POLICY assigned_workouts_update_athlete ON assigned_workouts
  FOR UPDATE USING (auth.uid() = athlete_id)
  WITH CHECK (auth.uid() = athlete_id);

-- Coaches can delete assigned workouts
CREATE POLICY assigned_workouts_delete_coach ON assigned_workouts
  FOR DELETE USING (auth.uid() = coach_id);

-- ====================== RACE GOALS ======================

-- Athletes see their own race goals
CREATE POLICY race_goals_select_athlete ON race_goals
  FOR SELECT USING (auth.uid() = athlete_id);

-- Coaches see race goals of their athletes
CREATE POLICY race_goals_select_coach ON race_goals
  FOR SELECT USING (auth.uid() = coach_id);

-- Athletes can manage their own race goals
CREATE POLICY race_goals_insert_athlete ON race_goals
  FOR INSERT WITH CHECK (auth.uid() = athlete_id);

CREATE POLICY race_goals_update_athlete ON race_goals
  FOR UPDATE USING (auth.uid() = athlete_id)
  WITH CHECK (auth.uid() = athlete_id);

-- Coaches can manage race goals for their athletes
CREATE POLICY race_goals_insert_coach ON race_goals
  FOR INSERT WITH CHECK (auth.uid() = coach_id);

CREATE POLICY race_goals_update_coach ON race_goals
  FOR UPDATE USING (auth.uid() = coach_id)
  WITH CHECK (auth.uid() = coach_id);

CREATE POLICY race_goals_delete ON race_goals
  FOR DELETE USING (auth.uid() = athlete_id OR auth.uid() = coach_id);

-- ====================== CONNECTED APPS ======================

-- Users see their own connected apps
CREATE POLICY connected_apps_select_own ON connected_apps
  FOR SELECT USING (auth.uid() = user_id);

-- Users manage their own connected apps
CREATE POLICY connected_apps_insert_own ON connected_apps
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY connected_apps_update_own ON connected_apps
  FOR UPDATE USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY connected_apps_delete_own ON connected_apps
  FOR DELETE USING (auth.uid() = user_id);
