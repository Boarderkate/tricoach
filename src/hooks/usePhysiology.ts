import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { physiologyApi } from '../services/api/physiology';

export function usePhysiology(athleteId: string) {
  return useQuery({
    queryKey: ['physiology', athleteId],
    queryFn: () => physiologyApi.getAllForAthlete(athleteId),
    enabled: !!athleteId,
  });
}

export function usePhysiologySwimming(athleteId: string) {
  return useQuery({
    queryKey: ['physiology', 'swimming', athleteId],
    queryFn: () => physiologyApi.getSwimming(athleteId),
    enabled: !!athleteId,
  });
}

export function usePhysiologyCycling(athleteId: string) {
  return useQuery({
    queryKey: ['physiology', 'cycling', athleteId],
    queryFn: () => physiologyApi.getCycling(athleteId),
    enabled: !!athleteId,
  });
}

export function usePhysiologyRunning(athleteId: string) {
  return useQuery({
    queryKey: ['physiology', 'running', athleteId],
    queryFn: () => physiologyApi.getRunning(athleteId),
    enabled: !!athleteId,
  });
}

export function useUpdateSwimmingPhysiology() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      athleteId,
      data,
    }: {
      athleteId: string;
      data: Parameters<typeof physiologyApi.upsertSwimming>[1];
    }) => physiologyApi.upsertSwimming(athleteId, data),
    onSuccess: (_, { athleteId }) => {
      queryClient.invalidateQueries({ queryKey: ['physiology', athleteId] });
      queryClient.invalidateQueries({
        queryKey: ['physiology', 'swimming', athleteId],
      });
    },
  });
}

export function useUpdateCyclingPhysiology() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      athleteId,
      data,
    }: {
      athleteId: string;
      data: Parameters<typeof physiologyApi.upsertCycling>[1];
    }) => physiologyApi.upsertCycling(athleteId, data),
    onSuccess: (_, { athleteId }) => {
      queryClient.invalidateQueries({ queryKey: ['physiology', athleteId] });
      queryClient.invalidateQueries({
        queryKey: ['physiology', 'cycling', athleteId],
      });
    },
  });
}

export function useUpdateRunningPhysiology() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      athleteId,
      data,
    }: {
      athleteId: string;
      data: Parameters<typeof physiologyApi.upsertRunning>[1];
    }) => physiologyApi.upsertRunning(athleteId, data),
    onSuccess: (_, { athleteId }) => {
      queryClient.invalidateQueries({ queryKey: ['physiology', athleteId] });
      queryClient.invalidateQueries({
        queryKey: ['physiology', 'running', athleteId],
      });
    },
  });
}
