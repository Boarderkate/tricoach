import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  useColorScheme,
  SafeAreaView,
} from 'react-native';
import { useAuth } from '../../../src/hooks/useAuth';
import { useWeekStats } from '../../../src/hooks/useWeekStats';

const STRINGS = {
  title: 'Ma Semaine',
  completed: 'Réalisés',
  planned: 'Planifiés',
  hours: 'Heures',
  compliance: 'Assiduité',
  swimming: 'Natation',
  cycling: 'Cyclisme',
  running: 'Course à pied',
  prevWeek: 'Semaine précédente',
  nextWeek: 'Semaine suivante',
};

const SPORT_COLORS: Record<string, string> = {
  swimming: '#0EA5E9', cycling: '#22C55E', running: '#F97316',
};
const SPORT_ICONS: Record<string, string> = {
  swimming: '\u{1F3CA}', cycling: '\u{1F6B4}', running: '\u{1F3C3}',
};
const SPORT_LABELS: Record<string, string> = {
  swimming: STRINGS.swimming, cycling: STRINGS.cycling, running: STRINGS.running,
};

export default function WeekScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { profile } = useAuth();
  const [weekOffset, setWeekOffset] = useState(0);
  const { data: stats } = useWeekStats(profile?.id ?? '', weekOffset);

  const compliance = stats?.compliance ?? 0;
  const completedWorkouts = stats?.completedWorkouts ?? 0;
  const totalWorkouts = stats?.totalWorkouts ?? 0;
  const totalHours = stats?.totalHours ?? 0;

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Header with week navigation */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setWeekOffset((o) => o - 1)} accessibilityLabel={STRINGS.prevWeek}>
            <Text style={styles.navBtn}>{'‹'}</Text>
          </TouchableOpacity>
          <Text style={[styles.title, isDark && styles.textDark]}>
            {STRINGS.title}
          </Text>
          <TouchableOpacity onPress={() => setWeekOffset((o) => o + 1)} accessibilityLabel={STRINGS.nextWeek}>
            <Text style={styles.navBtn}>{'›'}</Text>
          </TouchableOpacity>
        </View>

        {/* Stats Overview */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, isDark && styles.cardDark]}>
            <Text style={[styles.statValue, { color: '#0EA5E9' }]}>{completedWorkouts}/{totalWorkouts}</Text>
            <Text style={[styles.statLabel, isDark && styles.labelDark]}>{STRINGS.completed}</Text>
          </View>
          <View style={[styles.statCard, isDark && styles.cardDark]}>
            <Text style={[styles.statValue, { color: '#22C55E' }]}>{totalHours.toFixed(1)}h</Text>
            <Text style={[styles.statLabel, isDark && styles.labelDark]}>{STRINGS.hours}</Text>
          </View>
          <View style={[styles.statCard, isDark && styles.cardDark]}>
            <Text style={[styles.statValue, { color: compliance >= 80 ? '#22C55E' : compliance >= 50 ? '#F97316' : '#EF4444' }]}>
              {compliance}%
            </Text>
            <Text style={[styles.statLabel, isDark && styles.labelDark]}>{STRINGS.compliance}</Text>
          </View>
        </View>

        {/* Compliance Progress Bar */}
        <View style={[styles.progressContainer, isDark && styles.cardDark]}>
          <Text style={[styles.sectionTitle, isDark && styles.textDark]}>{STRINGS.compliance}</Text>
          <View style={styles.progressBarBg}>
            <View style={[styles.progressBarFill, { width: `${compliance}%`, backgroundColor: compliance >= 80 ? '#22C55E' : '#F97316' }]} />
          </View>
        </View>

        {/* Per-sport stats */}
        <View style={[styles.sportSection, isDark && styles.cardDark]}>
          {(['swimming', 'cycling', 'running'] as const).map((sport) => {
            const sportData = stats?.sportStats?.[sport];
            const distance = sportData?.distance ?? 0;
            const duration = sportData?.duration ?? 0;
            return (
              <View key={sport} style={styles.sportRow}>
                <Text style={styles.sportIcon}>{SPORT_ICONS[sport]}</Text>
                <Text style={[styles.sportName, isDark && styles.textDark]}>{SPORT_LABELS[sport]}</Text>
                <View style={styles.sportStats}>
                  <Text style={[styles.sportValue, { color: SPORT_COLORS[sport] }]}>
                    {distance >= 1000 ? `${(distance / 1000).toFixed(1)} km` : `${Math.round(distance)} m`}
                  </Text>
                  <Text style={[styles.sportDuration, isDark && styles.labelDark]}>
                    {duration > 0 ? `${Math.round(duration)} min` : '-'}
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        {/* Simple volume bars */}
        <View style={[styles.chartSection, isDark && styles.cardDark]}>
          <Text style={[styles.sectionTitle, isDark && styles.textDark]}>Volume par sport</Text>
          {(['swimming', 'cycling', 'running'] as const).map((sport) => {
            const sportData = stats?.sportStats?.[sport];
            const duration = sportData?.duration ?? 0;
            const maxDuration = Math.max(
              stats?.sportStats?.swimming?.duration ?? 0,
              stats?.sportStats?.cycling?.duration ?? 0,
              stats?.sportStats?.running?.duration ?? 0,
              1
            );
            const pct = (duration / maxDuration) * 100;
            return (
              <View key={sport} style={styles.barRow}>
                <Text style={styles.barLabel}>{SPORT_ICONS[sport]}</Text>
                <View style={styles.barTrack}>
                  <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: SPORT_COLORS[sport] }]} />
                </View>
                <Text style={[styles.barValue, isDark && styles.labelDark]}>{Math.round(duration)}min</Text>
              </View>
            );
          })}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  containerDark: { backgroundColor: '#000' },
  content: { padding: 20, gap: 16 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { fontSize: 24, fontWeight: '800', color: '#111827' },
  textDark: { color: '#F9FAFB' },
  navBtn: { fontSize: 28, color: '#0EA5E9', fontWeight: '300', paddingHorizontal: 12 },
  statsRow: { flexDirection: 'row', gap: 12 },
  statCard: {
    flex: 1, backgroundColor: '#fff', borderRadius: 16, padding: 16, alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  cardDark: { backgroundColor: '#1C1C1E' },
  statValue: { fontSize: 22, fontWeight: '800' },
  statLabel: { fontSize: 12, fontWeight: '600', color: '#6B7280', marginTop: 4 },
  labelDark: { color: '#9CA3AF' },
  progressContainer: { backgroundColor: '#fff', borderRadius: 16, padding: 16 },
  sectionTitle: { fontSize: 14, fontWeight: '700', color: '#374151', marginBottom: 12 },
  progressBarBg: { height: 10, backgroundColor: '#E5E7EB', borderRadius: 5, overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: 5 },
  sportSection: { backgroundColor: '#fff', borderRadius: 16, padding: 16, gap: 12 },
  sportRow: { flexDirection: 'row', alignItems: 'center' },
  sportIcon: { fontSize: 20, marginRight: 10 },
  sportName: { flex: 1, fontSize: 14, fontWeight: '600', color: '#374151' },
  sportStats: { alignItems: 'flex-end' },
  sportValue: { fontSize: 15, fontWeight: '700' },
  sportDuration: { fontSize: 12, color: '#6B7280' },
  chartSection: { backgroundColor: '#fff', borderRadius: 16, padding: 16, gap: 12 },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  barLabel: { fontSize: 16, width: 28 },
  barTrack: { flex: 1, height: 12, backgroundColor: '#E5E7EB', borderRadius: 6, overflow: 'hidden' },
  barFill: { height: '100%', borderRadius: 6 },
  barValue: { fontSize: 12, color: '#6B7280', width: 50, textAlign: 'right' },
});
