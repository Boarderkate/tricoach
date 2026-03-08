import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, useColorScheme } from 'react-native';

const SPORT_COLORS: Record<string, string> = {
  swimming: '#0EA5E9',
  cycling: '#22C55E',
  running: '#F97316',
};

const DAY_NAMES = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];

interface MiniWorkout {
  id: string;
  name: string;
  sport: string;
  status: string;
  estimatedDurationMin: number | null;
}

interface WeekViewProps {
  weekDates: string[]; // 7 date strings (Mon-Sun)
  workoutsByDate: Record<string, MiniWorkout[]>;
  onSelectWorkout: (id: string) => void;
}

export function WeekView({ weekDates, workoutsByDate, onSelectWorkout }: WeekViewProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const today = new Date().toISOString().split('T')[0];

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.container}>
      {weekDates.map((dateStr, i) => {
        const workouts = workoutsByDate[dateStr] ?? [];
        const isToday = dateStr === today;
        const dayNum = dateStr.split('-')[2];

        return (
          <View
            key={dateStr}
            style={[styles.dayColumn, isDark && styles.dayColumnDark, isToday && styles.todayColumn]}
          >
            <Text style={[styles.dayName, isDark && styles.textDark]}>
              {DAY_NAMES[i]}
            </Text>
            <Text style={[styles.dayNum, isDark && styles.textDark, isToday && styles.todayNum]}>
              {dayNum}
            </Text>

            <View style={styles.workoutsStack}>
              {workouts.map((w) => (
                <TouchableOpacity
                  key={w.id}
                  style={[styles.miniCard, { backgroundColor: SPORT_COLORS[w.sport] ?? '#94A3B8' }]}
                  onPress={() => onSelectWorkout(w.id)}
                  accessibilityLabel={w.name}
                >
                  <Text style={styles.miniCardText} numberOfLines={1}>
                    {w.name}
                  </Text>
                  {w.estimatedDurationMin ? (
                    <Text style={styles.miniCardDuration}>{w.estimatedDurationMin}min</Text>
                  ) : null}
                </TouchableOpacity>
              ))}
            </View>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 8, paddingVertical: 16 },
  dayColumn: {
    width: 100, marginHorizontal: 4, padding: 12, borderRadius: 12,
    backgroundColor: '#F9FAFB', alignItems: 'center',
  },
  dayColumnDark: { backgroundColor: '#1C1C1E' },
  todayColumn: { backgroundColor: '#E0F2FE' },
  dayName: { fontSize: 12, fontWeight: '600', color: '#6B7280' },
  dayNum: { fontSize: 18, fontWeight: '700', color: '#111827', marginBottom: 8 },
  todayNum: { color: '#0EA5E9' },
  textDark: { color: '#F9FAFB' },
  workoutsStack: { width: '100%', gap: 6 },
  miniCard: { paddingHorizontal: 8, paddingVertical: 6, borderRadius: 8 },
  miniCardText: { fontSize: 11, fontWeight: '600', color: '#fff' },
  miniCardDuration: { fontSize: 10, color: 'rgba(255,255,255,0.8)', marginTop: 2 },
});
