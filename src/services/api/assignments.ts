import { supabase } from '../supabase';

export const assignmentsApi = {
  async assignWorkoutToAthletes(params: {
    templateId: string;
    coachId: string;
    athleteIds: string[];
    scheduledDate: string;
    scheduledTime?: string;
    coachNotes?: string;
    segmentsSnapshot: unknown;
  }) {
    const assignments = params.athleteIds.map((athleteId) => ({
      template_id: params.templateId,
      coach_id: params.coachId,
      athlete_id: athleteId,
      scheduled_date: params.scheduledDate,
      scheduled_time: params.scheduledTime ?? null,
      coach_notes: params.coachNotes ?? null,
      segments_snapshot: params.segmentsSnapshot,
      status: 'upcoming' as const,
    }));

    const { data, error } = await supabase
      .from('assigned_workouts')
      .insert(assignments)
      .select();

    if (error) throw error;
    return data;
  },

  async updateWorkoutStatus(
    workoutId: string,
    status: 'upcoming' | 'completed' | 'skipped' | 'in_progress',
    extras?: {
      rpe?: number;
      athlete_feedback?: string;
      actual_duration_min?: number;
      actual_distance_m?: number;
      actual_avg_hr?: number;
      actual_avg_pace?: number;
      actual_avg_power?: number;
    }
  ) {
    const updateData: Record<string, unknown> = {
      status,
      updated_at: new Date().toISOString(),
    };

    if (status === 'completed') {
      updateData.completed_at = new Date().toISOString();
    }

    if (extras) {
      Object.assign(updateData, extras);
    }

    const { data, error } = await supabase
      .from('assigned_workouts')
      .update(updateData)
      .eq('id', workoutId)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async deleteAssignment(workoutId: string) {
    const { error } = await supabase
      .from('assigned_workouts')
      .delete()
      .eq('id', workoutId);

    if (error) throw error;
  },

  subscribeToAssignments(athleteId: string, callback: (payload: unknown) => void) {
    return supabase
      .channel(`assignments:${athleteId}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'assigned_workouts',
          filter: `athlete_id=eq.${athleteId}`,
        },
        callback
      )
      .subscribe();
  },
};
