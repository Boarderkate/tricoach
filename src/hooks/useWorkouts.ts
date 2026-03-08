import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { workoutsApi } from '../services/api/workouts';
import { useAuthStore } from '../stores/authStore';

export function useWorkoutTemplates() {
  const profile = useAuthStore((s) => s.profile);

  return useQuery({
    queryKey: ['workout-templates', profile?.id],
    queryFn: () => workoutsApi.getTemplates(profile!.id),
    enabled: !!profile?.id,
  });
}

export function useWorkoutTemplate(templateId: string) {
  return useQuery({
    queryKey: ['workout-template', templateId],
    queryFn: () => workoutsApi.getTemplateById(templateId),
    enabled: !!templateId,
  });
}

export function useWorkoutSegments(templateId: string) {
  return useQuery({
    queryKey: ['workout-segments', templateId],
    queryFn: () => workoutsApi.getTemplateSegments(templateId),
    enabled: !!templateId,
  });
}

export function useAssignedWorkouts(
  athleteId: string,
  startDate?: string,
  endDate?: string
) {
  return useQuery({
    queryKey: ['assigned-workouts', athleteId, startDate, endDate],
    queryFn: () => workoutsApi.getAssignedWorkouts(athleteId, startDate, endDate),
    enabled: !!athleteId,
  });
}

export function useCreateTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: workoutsApi.createTemplate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workout-templates'] });
    },
  });
}

export function useUpdateTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: Parameters<typeof workoutsApi.updateTemplate>[1] }) =>
      workoutsApi.updateTemplate(id, updates),
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: ['workout-templates'] });
      queryClient.invalidateQueries({ queryKey: ['workout-template', id] });
    },
  });
}

export function useDeleteTemplate() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: workoutsApi.deleteTemplate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['workout-templates'] });
    },
  });
}

export function useSaveSegments() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      templateId,
      segments,
    }: {
      templateId: string;
      segments: Parameters<typeof workoutsApi.saveSegments>[1];
    }) => workoutsApi.saveSegments(templateId, segments),
    onSuccess: (_, { templateId }) => {
      queryClient.invalidateQueries({ queryKey: ['workout-segments', templateId] });
    },
  });
}

export function useMarkWorkoutCompleted() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      feedback,
    }: {
      id: string;
      feedback: Parameters<typeof workoutsApi.markWorkoutCompleted>[1];
    }) => workoutsApi.markWorkoutCompleted(id, feedback),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assigned-workouts'] });
    },
  });
}
