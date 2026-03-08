import React from 'react';
import { View, Text, FlatList, StyleSheet, useColorScheme } from 'react-native';
import { WorkoutCard } from './WorkoutCard';

interface WorkoutItem {
  id: string;
  name: string;
  sport: string;
  status: string;
  scheduled_date: string;
  estimated_duration_min: number | null;
  estimated_distance_m: number | null;
  intensity: string | null;
  coach_notes: string | null;
  rpe: number | null;
  athlete_feedback: string | null;
  segments: Array<{
    tag: string | null;
    label: string | null;
    target_zone: number | null;
    duration_seconds: number | null;
    distance_meters: number | null;
    duration_type: string;
    is_repeat_block: boolean;
    repeat_count: number;
  }>;
}

interface ListViewProps {
  workouts: WorkoutItem[];
  onMarkCompleted: (id: string, rpe: number, feedback: string) => void;
  onRefresh?: () => void;
  refreshing?: boolean;
}

const MONTHS = [
  'janvier', 'février', 'mars', 'avril', 'mai', 'juin',
  'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre',
];

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function ListView({ workouts, onMarkCompleted, onRefresh, refreshing }: ListViewProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const today = new Date().toISOString().split('T')[0];

  // Group by date
  const grouped: { date: string; items: WorkoutItem[] }[] = [];
  let currentDate = '';
  for (const w of workouts) {
    if (w.scheduled_date !== currentDate) {
      currentDate = w.scheduled_date;
      grouped.push({ date: currentDate, items: [] });
    }
    grouped[grouped.length - 1].items.push(w);
  }

  const renderItem = ({ item }: { item: { date: string; items: WorkoutItem[] } }) => {
    const isToday = item.date === today;

    return (
      <View>
        <View style={[styles.dateHeader, isToday && styles.todayHeader]}>
          <Text style={[styles.dateText, isDark && styles.dateTextDark, isToday && styles.todayText]}>
            {isToday ? "Aujourd'hui" : formatDate(item.date)}
          </Text>
        </View>
        {item.items.map((w) => (
          <WorkoutCard
            key={w.id}
            id={w.id}
            name={w.name}
            sport={w.sport}
            status={w.status}
            estimatedDurationMin={w.estimated_duration_min}
            estimatedDistanceM={w.estimated_distance_m}
            intensity={w.intensity}
            coachNotes={w.coach_notes}
            segments={w.segments}
            scheduledDate={w.scheduled_date}
            rpe={w.rpe}
            athleteFeedback={w.athlete_feedback}
            onMarkCompleted={onMarkCompleted}
          />
        ))}
      </View>
    );
  };

  return (
    <FlatList
      data={grouped}
      renderItem={renderItem}
      keyExtractor={(item) => item.date}
      contentContainerStyle={styles.list}
      onRefresh={onRefresh}
      refreshing={refreshing ?? false}
      ListEmptyComponent={
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyText, isDark && styles.dateTextDark]}>
            Aucun entraînement prévu
          </Text>
        </View>
      }
    />
  );
}

const styles = StyleSheet.create({
  list: { paddingVertical: 8 },
  dateHeader: { paddingHorizontal: 20, paddingVertical: 8, marginTop: 8 },
  todayHeader: {
    backgroundColor: '#E0F2FE',
    marginHorizontal: 16,
    borderRadius: 8,
    marginBottom: 4,
  },
  dateText: { fontSize: 13, fontWeight: '600', color: '#6B7280', textTransform: 'capitalize' },
  dateTextDark: { color: '#9CA3AF' },
  todayText: { color: '#0EA5E9', fontWeight: '700' },
  emptyContainer: { padding: 48, alignItems: 'center' },
  emptyText: { fontSize: 16, color: '#9CA3AF' },
});
