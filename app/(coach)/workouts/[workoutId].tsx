import React, { useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  StyleSheet,
  useColorScheme,
  SafeAreaView,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useWorkoutTemplate, useWorkoutSegments } from '../../../src/hooks/useWorkouts';
import { useWorkoutBuilderStore } from '../../../src/stores/workoutBuilderStore';

export default function EditWorkoutScreen() {
  const { workoutId } = useLocalSearchParams<{ workoutId: string }>();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const { data: template, isLoading: templateLoading } = useWorkoutTemplate(workoutId ?? '');
  const { data: segments, isLoading: segmentsLoading } = useWorkoutSegments(workoutId ?? '');
  const loadTemplate = useWorkoutBuilderStore((s) => s.loadTemplate);

  useEffect(() => {
    if (template && segments) {
      loadTemplate({
        templateId: template.id,
        name: template.name,
        sport: template.sport as 'swimming' | 'cycling' | 'running',
        description: template.description ?? '',
        intensity: (template.intensity as 'easy' | 'moderate' | 'hard' | 'very_hard' | 'max') ?? 'moderate',
        segments: segments.map((seg, i) => ({
          id: `seg_${seg.id}`,
          sortOrder: i,
          parentRepeatId: seg.parent_repeat_id,
          isRepeatBlock: seg.is_repeat_block,
          repeatCount: seg.repeat_count,
          targetType: seg.target_type as 'pace_zone' | 'hr_zone' | 'power_zone' | 'fixed_pace' | 'fixed_power' | 'free',
          targetZone: seg.target_zone,
          targetPaceMin: seg.target_pace_min,
          targetPaceMax: seg.target_pace_max,
          targetPowerMin: seg.target_power_min,
          targetPowerMax: seg.target_power_max,
          targetHrMin: seg.target_hr_min,
          targetHrMax: seg.target_hr_max,
          durationType: seg.duration_type as 'distance' | 'time',
          durationSeconds: seg.duration_seconds,
          distanceMeters: seg.distance_meters,
          tag: seg.tag as 'warmup' | 'main' | 'recovery' | 'cooldown' | 'race' | 'threshold' | 'interval' | 'endurance' | null,
          label: seg.label ?? '',
          notes: seg.notes ?? '',
          isExpanded: false,
        })),
      });
      // Navigate to create screen which uses the store
      router.replace('/(coach)/workouts/create');
    }
  }, [template, segments, loadTemplate, router]);

  if (templateLoading || segmentsLoading) {
    return (
      <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#0EA5E9" />
          <Text style={[styles.loadingText, isDark && styles.textDark]}>Chargement...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <View style={styles.center}>
        <TouchableOpacity onPress={() => router.back()} accessibilityLabel="Retour">
          <Text style={styles.backBtn}>{'← Retour'}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  containerDark: { backgroundColor: '#000' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 16 },
  loadingText: { fontSize: 16, color: '#6B7280', marginTop: 12 },
  textDark: { color: '#F9FAFB' },
  backBtn: { color: '#0EA5E9', fontSize: 16, fontWeight: '600' },
});
