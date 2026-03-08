import { supabase } from '../supabase';

export interface WorkoutTemplateRow {
  id: string;
  coach_id: string;
  name: string;
  sport: 'swimming' | 'cycling' | 'running';
  description: string | null;
  estimated_duration_min: number | null;
  estimated_distance_m: number | null;
  intensity: string | null;
  tags: string[] | null;
  created_at: string;
  updated_at: string;
}

export interface WorkoutSegmentRow {
  id: string;
  template_id: string;
  parent_repeat_id: string | null;
  sort_order: number;
  is_repeat_block: boolean;
  repeat_count: number;
  target_type: string;
  target_zone: number | null;
  target_pace_min: number | null;
  target_pace_max: number | null;
  target_power_min: number | null;
  target_power_max: number | null;
  target_hr_min: number | null;
  target_hr_max: number | null;
  duration_type: string;
  duration_seconds: number | null;
  distance_meters: number | null;
  tag: string | null;
  label: string | null;
  notes: string | null;
}

export interface AssignedWorkoutRow {
  id: string;
  template_id: string | null;
  coach_id: string;
  athlete_id: string;
  scheduled_date: string;
  scheduled_time: string | null;
  status: string;
  completed_at: string | null;
  actual_duration_min: number | null;
  actual_distance_m: number | null;
  actual_avg_hr: number | null;
  actual_avg_pace: number | null;
  actual_avg_power: number | null;
  coach_notes: string | null;
  athlete_feedback: string | null;
  rpe: number | null;
  segments_snapshot: unknown;
  created_at: string;
  updated_at: string;
  workout_templates?: WorkoutTemplateRow;
}

export const workoutsApi = {
  async getTemplates(coachId: string) {
    const { data, error } = await supabase
      .from('workout_templates')
      .select('*')
      .eq('coach_id', coachId)
      .order('updated_at', { ascending: false });

    if (error) throw error;
    return data as WorkoutTemplateRow[];
  },

  async getTemplateById(id: string) {
    const { data, error } = await supabase
      .from('workout_templates')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data as WorkoutTemplateRow;
  },

  async getTemplateSegments(templateId: string) {
    const { data, error } = await supabase
      .from('workout_segments')
      .select('*')
      .eq('template_id', templateId)
      .order('sort_order', { ascending: true });

    if (error) throw error;
    return data as WorkoutSegmentRow[];
  },

  async createTemplate(template: Omit<WorkoutTemplateRow, 'id' | 'created_at' | 'updated_at'>) {
    const { data, error } = await supabase
      .from('workout_templates')
      .insert(template)
      .select()
      .single();

    if (error) throw error;
    return data as WorkoutTemplateRow;
  },

  async updateTemplate(id: string, updates: Partial<WorkoutTemplateRow>) {
    const { data, error } = await supabase
      .from('workout_templates')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as WorkoutTemplateRow;
  },

  async deleteTemplate(id: string) {
    const { error } = await supabase
      .from('workout_templates')
      .delete()
      .eq('id', id);

    if (error) throw error;
  },

  async saveSegments(templateId: string, segments: Omit<WorkoutSegmentRow, 'id'>[]) {
    // Delete existing segments
    await supabase
      .from('workout_segments')
      .delete()
      .eq('template_id', templateId);

    if (segments.length === 0) return [];

    const { data, error } = await supabase
      .from('workout_segments')
      .insert(segments)
      .select();

    if (error) throw error;
    return data as WorkoutSegmentRow[];
  },

  async getAssignedWorkouts(athleteId: string, startDate?: string, endDate?: string) {
    let query = supabase
      .from('assigned_workouts')
      .select('*, workout_templates(*)')
      .eq('athlete_id', athleteId)
      .order('scheduled_date', { ascending: true });

    if (startDate) query = query.gte('scheduled_date', startDate);
    if (endDate) query = query.lte('scheduled_date', endDate);

    const { data, error } = await query;
    if (error) throw error;
    return data as AssignedWorkoutRow[];
  },

  async getCoachAssignedWorkouts(coachId: string, startDate?: string, endDate?: string) {
    let query = supabase
      .from('assigned_workouts')
      .select('*, workout_templates(*)')
      .eq('coach_id', coachId)
      .order('scheduled_date', { ascending: true });

    if (startDate) query = query.gte('scheduled_date', startDate);
    if (endDate) query = query.lte('scheduled_date', endDate);

    const { data, error } = await query;
    if (error) throw error;
    return data as AssignedWorkoutRow[];
  },

  async assignWorkout(assignment: {
    template_id: string;
    coach_id: string;
    athlete_id: string;
    scheduled_date: string;
    scheduled_time?: string;
    coach_notes?: string;
    segments_snapshot: unknown;
  }) {
    const { data, error } = await supabase
      .from('assigned_workouts')
      .insert({
        ...assignment,
        status: 'upcoming',
      })
      .select()
      .single();

    if (error) throw error;
    return data as AssignedWorkoutRow;
  },

  async updateAssignedWorkout(id: string, updates: Partial<AssignedWorkoutRow>) {
    const { data, error } = await supabase
      .from('assigned_workouts')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    return data as AssignedWorkoutRow;
  },

  async markWorkoutCompleted(
    id: string,
    feedback: {
      rpe?: number;
      athlete_feedback?: string;
      actual_duration_min?: number;
      actual_distance_m?: number;
      actual_avg_hr?: number;
      actual_avg_pace?: number;
      actual_avg_power?: number;
    }
  ) {
    return workoutsApi.updateAssignedWorkout(id, {
      ...feedback,
      status: 'completed',
      completed_at: new Date().toISOString(),
    } as Partial<AssignedWorkoutRow>);
  },
};
