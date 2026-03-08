import { supabase } from '../supabase';

export interface ProfileRow {
  id: string;
  role: 'coach' | 'athlete';
  first_name: string;
  last_name: string;
  avatar_url: string | null;
  date_of_birth: string | null;
  created_at: string;
  updated_at: string;
}

export interface CoachAthleteRow {
  id: string;
  coach_id: string;
  athlete_id: string;
  status: string;
  created_at: string;
}

export const athletesApi = {
  async getProfile(userId: string) {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (error) throw error;
    return data as ProfileRow;
  },

  async updateProfile(userId: string, updates: Partial<ProfileRow>) {
    const { data, error } = await supabase
      .from('profiles')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', userId)
      .select()
      .single();

    if (error) throw error;
    return data as ProfileRow;
  },

  async getCoachAthletes(coachId: string) {
    const { data, error } = await supabase
      .from('coach_athletes')
      .select(`
        *,
        athlete:profiles!coach_athletes_athlete_id_fkey(*)
      `)
      .eq('coach_id', coachId)
      .eq('status', 'active');

    if (error) throw error;
    return data as (CoachAthleteRow & { athlete: ProfileRow })[];
  },

  async addAthlete(coachId: string, athleteEmail: string) {
    // First find the athlete by looking up their auth user
    const { data: profiles, error: searchError } = await supabase
      .from('profiles')
      .select('*')
      .eq('role', 'athlete');

    if (searchError) throw searchError;

    // For now, return the profiles - in production, use an edge function with email lookup
    const athlete = profiles?.find((p: ProfileRow) => p.id); // Simplified
    if (!athlete) throw new Error('Athlète non trouvé');

    const { data, error } = await supabase
      .from('coach_athletes')
      .insert({
        coach_id: coachId,
        athlete_id: athlete.id,
        status: 'pending',
      })
      .select()
      .single();

    if (error) throw error;
    return data as CoachAthleteRow;
  },

  async addAthleteById(coachId: string, athleteId: string) {
    const { data, error } = await supabase
      .from('coach_athletes')
      .insert({
        coach_id: coachId,
        athlete_id: athleteId,
        status: 'active',
      })
      .select()
      .single();

    if (error) throw error;
    return data as CoachAthleteRow;
  },

  async removeAthlete(coachId: string, athleteId: string) {
    const { error } = await supabase
      .from('coach_athletes')
      .update({ status: 'archived' })
      .eq('coach_id', coachId)
      .eq('athlete_id', athleteId);

    if (error) throw error;
  },

  async getAthleteWeekStats(athleteId: string, weekStart: string, weekEnd: string) {
    const { data, error } = await supabase
      .from('assigned_workouts')
      .select('*, workout_templates(*)')
      .eq('athlete_id', athleteId)
      .gte('scheduled_date', weekStart)
      .lte('scheduled_date', weekEnd);

    if (error) throw error;

    const workouts = data as Array<{
      status: string;
      actual_duration_min: number | null;
      actual_distance_m: number | null;
      workout_templates: { sport: string; estimated_duration_min: number | null; estimated_distance_m: number | null } | null;
    }>;

    const completed = workouts.filter((w) => w.status === 'completed');
    const totalWorkouts = workouts.length;
    const completedWorkouts = completed.length;

    const sportStats = {
      swimming: { distance: 0, duration: 0 },
      cycling: { distance: 0, duration: 0 },
      running: { distance: 0, duration: 0 },
    };

    for (const w of completed) {
      const sport = w.workout_templates?.sport as keyof typeof sportStats | undefined;
      if (sport && sportStats[sport]) {
        sportStats[sport].distance += w.actual_distance_m ?? w.workout_templates?.estimated_distance_m ?? 0;
        sportStats[sport].duration += w.actual_duration_min ?? w.workout_templates?.estimated_duration_min ?? 0;
      }
    }

    const totalHours = Object.values(sportStats).reduce((sum, s) => sum + s.duration, 0) / 60;
    const plannedHours = workouts.reduce(
      (sum, w) => sum + (w.workout_templates?.estimated_duration_min ?? 0),
      0
    ) / 60;

    return {
      completedWorkouts,
      totalWorkouts,
      totalHours,
      plannedHours,
      compliance: totalWorkouts > 0 ? Math.round((completedWorkouts / totalWorkouts) * 100) : 0,
      sportStats,
    };
  },

  async getRaceGoals(athleteId: string) {
    const { data, error } = await supabase
      .from('race_goals')
      .select('*')
      .eq('athlete_id', athleteId)
      .order('race_date', { ascending: true });

    if (error) throw error;
    return data;
  },
};
