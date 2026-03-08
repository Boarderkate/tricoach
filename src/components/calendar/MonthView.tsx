import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, useColorScheme } from 'react-native';

const SPORT_COLORS: Record<string, string> = {
  swimming: '#0EA5E9',
  cycling: '#22C55E',
  running: '#F97316',
};

const DAYS = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
const MONTHS = [
  'Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin',
  'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre',
];

interface WorkoutDot {
  sport: string;
  status: string;
}

interface MonthViewProps {
  year: number;
  month: number; // 0-11
  workoutsByDate: Record<string, WorkoutDot[]>;
  selectedDate: string;
  onSelectDate: (date: string) => void;
}

export function MonthView({ year, month, workoutsByDate, selectedDate, onSelectDate }: MonthViewProps) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();

  // Monday = 0
  let startWeekday = firstDay.getDay() - 1;
  if (startWeekday < 0) startWeekday = 6;

  const today = new Date().toISOString().split('T')[0];

  const cells: (number | null)[] = [];
  for (let i = 0; i < startWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);
  while (cells.length % 7 !== 0) cells.push(null);

  const weeks: (number | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) {
    weeks.push(cells.slice(i, i + 7));
  }

  return (
    <View style={[styles.container, isDark && styles.containerDark]}>
      <Text style={[styles.monthTitle, isDark && styles.textDark]}>
        {MONTHS[month]} {year}
      </Text>

      <View style={styles.headerRow}>
        {DAYS.map((d) => (
          <View key={d} style={styles.headerCell}>
            <Text style={[styles.headerText, isDark && styles.headerTextDark]}>{d}</Text>
          </View>
        ))}
      </View>

      {weeks.map((week, wi) => (
        <View key={`w-${wi}`} style={styles.weekRow}>
          {week.map((day, di) => {
            if (day === null) {
              return <View key={`e-${di}`} style={styles.dayCell} />;
            }

            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
            const dots = workoutsByDate[dateStr] ?? [];
            const isToday = dateStr === today;
            const isSelected = dateStr === selectedDate;

            return (
              <TouchableOpacity
                key={dateStr}
                style={[
                  styles.dayCell,
                  isToday && styles.todayCell,
                  isSelected && styles.selectedCell,
                ]}
                onPress={() => onSelectDate(dateStr)}
                accessibilityLabel={`${day} ${MONTHS[month]}`}
              >
                <Text
                  style={[
                    styles.dayText,
                    isDark && styles.textDark,
                    isToday && styles.todayText,
                    isSelected && styles.selectedText,
                  ]}
                >
                  {day}
                </Text>
                <View style={styles.dotsRow}>
                  {dots.slice(0, 3).map((dot, i) => (
                    <View
                      key={`dot-${i}`}
                      style={[styles.dot, { backgroundColor: SPORT_COLORS[dot.sport] ?? '#94A3B8' }]}
                    />
                  ))}
                </View>
              </TouchableOpacity>
            );
          })}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  containerDark: {},
  monthTitle: { fontSize: 18, fontWeight: '700', color: '#111827', textAlign: 'center', marginBottom: 16 },
  textDark: { color: '#F9FAFB' },
  headerRow: { flexDirection: 'row', marginBottom: 8 },
  headerCell: { flex: 1, alignItems: 'center' },
  headerText: { fontSize: 12, fontWeight: '600', color: '#9CA3AF' },
  headerTextDark: { color: '#6B7280' },
  weekRow: { flexDirection: 'row', marginBottom: 4 },
  dayCell: { flex: 1, alignItems: 'center', paddingVertical: 8, borderRadius: 8 },
  todayCell: { backgroundColor: '#E0F2FE' },
  selectedCell: { backgroundColor: '#0EA5E9' },
  dayText: { fontSize: 14, color: '#374151', fontWeight: '500' },
  todayText: { color: '#0EA5E9', fontWeight: '700' },
  selectedText: { color: '#fff', fontWeight: '700' },
  dotsRow: { flexDirection: 'row', gap: 3, marginTop: 4 },
  dot: { width: 5, height: 5, borderRadius: 3 },
});
