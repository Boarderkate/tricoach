import React from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  useColorScheme,
  SafeAreaView,
} from 'react-native';
import { useAuth } from '../../../src/hooks/useAuth';
import { useAssignedWorkouts } from '../../../src/hooks/useWorkouts';

const STRINGS = {
  title: 'Activité',
  noActivity: 'Aucune activité récente',
};

const SPORT_COLORS: Record<string, string> = {
  swimming: '#0EA5E9', cycling: '#22C55E', running: '#F97316',
};
const SPORT_ICONS: Record<string, string> = {
  swimming: '\u{1F3CA}', cycling: '\u{1F6B4}', running: '\u{1F3C3}',
};

const MONTHS = [
  'jan.', 'fév.', 'mars', 'avr.', 'mai', 'juin',
  'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.',
];

function formatDate(dateStr: string): string {
  const d = new Date(dateStr + 'T00:00:00');
  return `${d.getDate()} ${MONTHS[d.getMonth()]}`;
}

interface ActivityItem {
  id: string;
  sport: string;
  name: string;
  date: string;
  duration: number | null;
  distance: number | null;
  avgHr: number | null;
  rpe: number | null;
}

export default function ActivityScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { profile } = useAuth();
  const { data: workouts, refetch, isRefetching } = useAssignedWorkouts(profile?.id ?? '');

  const completedWorkouts: ActivityItem[] = (workouts ?? [])
    .filter((w) => w.status === 'completed')
    .map((w) => ({
      id: w.id,
      sport: w.workout_templates?.sport ?? 'running',
      name: w.workout_templates?.name ?? 'Entraînement',
      date: w.scheduled_date,
      duration: w.actual_duration_min ?? w.workout_templates?.estimated_duration_min ?? null,
      distance: w.actual_distance_m ?? w.workout_templates?.estimated_distance_m ?? null,
      avgHr: w.actual_avg_hr,
      rpe: w.rpe,
    }))
    .sort((a, b) => b.date.localeCompare(a.date));

  const renderItem = ({ item }: { item: ActivityItem }) => {
    const sportColor = SPORT_COLORS[item.sport] ?? '#94A3B8';
    return (
      <View style={[styles.card, isDark && styles.cardDark, { borderLeftColor: sportColor }]}>
        <View style={styles.cardHeader}>
          <Text style={styles.sportIcon}>{SPORT_ICONS[item.sport] ?? '\u{1F3C3}'}</Text>
          <View style={styles.cardInfo}>
            <Text style={[styles.cardName, isDark && styles.textDark]} numberOfLines={1}>{item.name}</Text>
            <Text style={[styles.cardDate, isDark && styles.labelDark]}>{formatDate(item.date)}</Text>
          </View>
          {item.rpe ? (
            <View style={[styles.rpeBadge, { backgroundColor: getRpeColor(item.rpe) + '20' }]}>
              <Text style={[styles.rpeText, { color: getRpeColor(item.rpe) }]}>RPE {item.rpe}</Text>
            </View>
          ) : null}
        </View>
        <View style={styles.metricsRow}>
          {item.duration ? (
            <View style={styles.metric}>
              <Text style={[styles.metricValue, isDark && styles.textDark]}>
                {item.duration < 60 ? `${item.duration}min` : `${Math.floor(item.duration / 60)}h${(item.duration % 60).toString().padStart(2, '0')}`}
              </Text>
              <Text style={[styles.metricLabel, isDark && styles.labelDark]}>Durée</Text>
            </View>
          ) : null}
          {item.distance ? (
            <View style={styles.metric}>
              <Text style={[styles.metricValue, isDark && styles.textDark]}>
                {item.distance >= 1000 ? `${(item.distance / 1000).toFixed(1)} km` : `${item.distance} m`}
              </Text>
              <Text style={[styles.metricLabel, isDark && styles.labelDark]}>Distance</Text>
            </View>
          ) : null}
          {item.avgHr ? (
            <View style={styles.metric}>
              <Text style={[styles.metricValue, isDark && styles.textDark]}>{item.avgHr} bpm</Text>
              <Text style={[styles.metricLabel, isDark && styles.labelDark]}>FC moy.</Text>
            </View>
          ) : null}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <Text style={[styles.title, isDark && styles.textDark]}>{STRINGS.title}</Text>
      <FlatList
        data={completedWorkouts}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        onRefresh={refetch}
        refreshing={isRefetching}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyText, isDark && styles.labelDark]}>{STRINGS.noActivity}</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

function getRpeColor(rpe: number): string {
  if (rpe <= 3) return '#22C55E';
  if (rpe <= 5) return '#3B82F6';
  if (rpe <= 7) return '#F97316';
  return '#EF4444';
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  containerDark: { backgroundColor: '#000' },
  title: { fontSize: 28, fontWeight: '800', color: '#111827', paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 },
  textDark: { color: '#F9FAFB' },
  labelDark: { color: '#9CA3AF' },
  list: { padding: 16, gap: 10 },
  card: {
    backgroundColor: '#fff', borderRadius: 16, borderLeftWidth: 4, padding: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  cardDark: { backgroundColor: '#1C1C1E' },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  sportIcon: { fontSize: 22, marginRight: 10 },
  cardInfo: { flex: 1 },
  cardName: { fontSize: 15, fontWeight: '600', color: '#111827' },
  cardDate: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  rpeBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  rpeText: { fontSize: 12, fontWeight: '700' },
  metricsRow: { flexDirection: 'row', marginTop: 12, gap: 16 },
  metric: {},
  metricValue: { fontSize: 14, fontWeight: '700', color: '#111827' },
  metricLabel: { fontSize: 11, color: '#6B7280' },
  emptyContainer: { padding: 48, alignItems: 'center' },
  emptyText: { fontSize: 16, color: '#9CA3AF' },
});
