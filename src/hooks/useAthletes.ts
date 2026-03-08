import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { athletesApi } from '../services/api/athletes';
import { useAuthStore } from '../stores/authStore';

export function useCoachAthletes() {
  const profile = useAuthStore((s) => s.profile);

  return useQuery({
    queryKey: ['coach-athletes', profile?.id],
    queryFn: () => athletesApi.getCoachAthletes(profile!.id),
    enabled: !!profile?.id && profile?.role === 'coach',
  });
}

export function useAthleteProfile(athleteId: string) {
  return useQuery({
    queryKey: ['athlete-profile', athleteId],
    queryFn: () => athletesApi.getProfile(athleteId),
    enabled: !!athleteId,
  });
}

export function useAddAthlete() {
  const queryClient = useQueryClient();
  const profile = useAuthStore((s) => s.profile);

  return useMutation({
    mutationFn: (athleteId: string) =>
      athletesApi.addAthleteById(profile!.id, athleteId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coach-athletes'] });
    },
  });
}

export function useRemoveAthlete() {
  const queryClient = useQueryClient();
  const profile = useAuthStore((s) => s.profile);

  return useMutation({
    mutationFn: (athleteId: string) =>
      athletesApi.removeAthlete(profile!.id, athleteId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['coach-athletes'] });
    },
  });
}

export function useRaceGoals(athleteId: string) {
  return useQuery({
    queryKey: ['race-goals', athleteId],
    queryFn: () => athletesApi.getRaceGoals(athleteId),
    enabled: !!athleteId,
  });
}
