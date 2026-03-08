import React, { useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet, useColorScheme, SafeAreaView } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAssignedWorkouts } from '../../../../src/hooks/useWorkouts';
import { MonthView } from '../../../../src/components/calendar/MonthView';

const SPORT_COLORS: Record<string, string> = { swimming: '#0EA5E9', cycling: '#22C55E', running: '#F97316' };
const SPORT_ICONS: Record<string, string> = { swimming: '\u{1F3CA}', cycling: '\u{1F6B4}', running: '\u{1F3C3}' };
const STATUS_CONFIG: Record<string, { label: string; color: string }> = {
  upcoming: { label: 'À venir', color: '#3B82F6' },
  completed: { label: 'Réalisé', color: '#22C55E' },
  skipped: { label: 'Manqué', color: '#EF4444' },
  in_progress: { label: 'En cours', color: '#F59E0B' },
};

export default function AthleteCalendarScreen() {
  const { athleteId } = useLocalSearchParams<{ athleteId: string }>();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const { data: workouts } = useAssignedWorkouts(athleteId ?? '');

  const now = new Date();
  const workoutsByDate = useMemo(() => {
    const map: Record<string, Array<{ sport: string; status: string }>> = {};
    for (const w of workouts ?? []) {
      if (!map[w.scheduled_date]) map[w.scheduled_date] = [];
      map[w.scheduled_date].push({ sport: w.workout_templates?.sport ?? 'running', status: w.status });
    }
    return map;
  }, [workouts]);

  const dayWorkouts = (workouts ?? []).filter((w) => w.scheduled_date === selectedDate);

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <TouchableOpacity onPress={() => router.back()} style={styles.backRow} accessibilityLabel="Retour">
        <Text style={styles.backBtn}>{'← Retour'}</Text>
      </TouchableOpacity>

      <MonthView
        year={now.getFullYear()}
        month={now.getMonth()}
        workoutsByDate={workoutsByDate}
        selectedDate={selectedDate}
        onSelectDate={setSelectedDate}
      />

      <ScrollView contentContainerStyle={styles.list}>
        {dayWorkouts.length === 0 && (
          <Text style={[styles.emptyText, isDark && styles.labelDark]}>Aucun entraînement ce jour</Text>
        )}
        {dayWorkouts.map((w) => {
          const sport = w.workout_templates?.sport ?? 'running';
          const st = STATUS_CONFIG[w.status] ?? STATUS_CONFIG.upcoming;
          return (
            <View key={w.id} style={[styles.card, isDark && styles.cardDark, { borderLeftColor: SPORT_COLORS[sport] }]}>
              <Text style={styles.icon}>{SPORT_ICONS[sport]}</Text>
              <View style={styles.cardInfo}>
                <Text style={[styles.cardName, isDark && styles.textDark]}>{w.workout_templates?.name ?? 'Entraînement'}</Text>
              </View>
              <View style={[styles.badge, { backgroundColor: st.color + '20' }]}>
                <Text style={[styles.badgeText, { color: st.color }]}>{st.label}</Text>
              </View>
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  containerDark: { backgroundColor: '#000' },
  backRow: { paddingHorizontal: 20, paddingTop: 12 },
  backBtn: { color: '#0EA5E9', fontSize: 16, fontWeight: '600' },
  textDark: { color: '#F9FAFB' },
  labelDark: { color: '#9CA3AF' },
  list: { padding: 16, gap: 8 },
  emptyText: { fontSize: 14, color: '#9CA3AF', textAlign: 'center', padding: 24 },
  card: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12,
    borderLeftWidth: 4, padding: 14, gap: 10,
  },
  cardDark: { backgroundColor: '#1C1C1E' },
  icon: { fontSize: 20 },
  cardInfo: { flex: 1 },
  cardName: { fontSize: 15, fontWeight: '600', color: '#111827' },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99 },
  badgeText: { fontSize: 11, fontWeight: '600' },
});
