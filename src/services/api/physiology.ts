import { supabase } from '../supabase';

export interface PhysiologySwimmingRow {
  id: string;
  athlete_id: string;
  hr_max: number | null;
  sv1_hr: number | null;
  sv2_hr: number | null;
  css_pace_100m: number | null;
  hr_zones: Record<string, [number, number]> | null;
  pace_zones: Record<string, [number, number]> | null;
  updated_at: string;
}

export interface PhysiologyCyclingRow {
  id: string;
  athlete_id: string;
  hr_max: number | null;
  sv1_hr: number | null;
  sv2_hr: number | null;
  ftp: number | null;
  hr_zones: Record<string, [number, number]> | null;
  power_zones: Record<string, [number, number]> | null;
  updated_at: string;
}

export interface PhysiologyRunningRow {
  id: string;
  athlete_id: string;
  hr_max: number | null;
  sv1_hr: number | null;
  sv1_pace: number | null;
  sv2_hr: number | null;
  sv2_pace: number | null;
  ftp_pace: number | null;
  hr_zones: Record<string, [number, number]> | null;
  pace_zones: Record<string, [number, number]> | null;
  updated_at: string;
}

export const physiologyApi = {
  async getSwimming(athleteId: string) {
    const { data, error } = await supabase
      .from('physiology_swimming')
      .select('*')
      .eq('athlete_id', athleteId)
      .maybeSingle();

    if (error) throw error;
    return data as PhysiologySwimmingRow | null;
  },

  async getCycling(athleteId: string) {
    const { data, error } = await supabase
      .from('physiology_cycling')
      .select('*')
      .eq('athlete_id', athleteId)
      .maybeSingle();

    if (error) throw error;
    return data as PhysiologyCyclingRow | null;
  },

  async getRunning(athleteId: string) {
    const { data, error } = await supabase
      .from('physiology_running')
      .select('*')
      .eq('athlete_id', athleteId)
      .maybeSingle();

    if (error) throw error;
    return data as PhysiologyRunningRow | null;
  },

  async getAllForAthlete(athleteId: string) {
    const [swimming, cycling, running] = await Promise.all([
      physiologyApi.getSwimming(athleteId),
      physiologyApi.getCycling(athleteId),
      physiologyApi.getRunning(athleteId),
    ]);
    return { swimming, cycling, running };
  },

  async upsertSwimming(athleteId: string, data: Partial<PhysiologySwimmingRow>) {
    const { data: result, error } = await supabase
      .from('physiology_swimming')
      .upsert(
        { ...data, athlete_id: athleteId, updated_at: new Date().toISOString() },
        { onConflict: 'athlete_id' }
      )
      .select()
      .single();

    if (error) throw error;
    return result as PhysiologySwimmingRow;
  },

  async upsertCycling(athleteId: string, data: Partial<PhysiologyCyclingRow>) {
    const { data: result, error } = await supabase
      .from('physiology_cycling')
      .upsert(
        { ...data, athlete_id: athleteId, updated_at: new Date().toISOString() },
        { onConflict: 'athlete_id' }
      )
      .select()
      .single();

    if (error) throw error;
    return result as PhysiologyCyclingRow;
  },

  async upsertRunning(athleteId: string, data: Partial<PhysiologyRunningRow>) {
    const { data: result, error } = await supabase
      .from('physiology_running')
      .upsert(
        { ...data, athlete_id: athleteId, updated_at: new Date().toISOString() },
        { onConflict: 'athlete_id' }
      )
      .select()
      .single();

    if (error) throw error;
    return result as PhysiologyRunningRow;
  },
};
