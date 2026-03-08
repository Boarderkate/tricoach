import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  useColorScheme,
  SafeAreaView,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAthleteProfile } from '../../../../src/hooks/useAthletes';
import { useWeekStats } from '../../../../src/hooks/useWeekStats';
import { useAssignedWorkouts } from '../../../../src/hooks/useWorkouts';

const SPORT_COLORS: Record<string, string> = { swimming: '#0EA5E9', cycling: '#22C55E', running: '#F97316' };
const SPORT_ICONS: Record<string, string> = { swimming: '\u{1F3CA}', cycling: '\u{1F6B4}', running: '\u{1F3C3}' };

const STRINGS = {
  sessions: 'Séances',
  hours: 'Heures',
  compliance: 'Assiduité',
  recentWorkouts: 'Entraînements récents',
  assign: 'Assigner un entraînement',
  noWorkouts: 'Aucun entraînement',
  viewCalendar: 'Voir calendrier',
};

const STATUS_LABELS: Record<string, { label: string; color: string }> = {
  upcoming: { label: 'À venir', color: '#3B82F6' },
  completed: { label: 'Réalisé', color: '#22C55E' },
  skipped: { label: 'Manqué', color: '#EF4444' },
  in_progress: { label: 'En cours', color: '#F59E0B' },
};

export default function AthleteDetailScreen() {
  const { athleteId } = useLocalSearchParams<{ athleteId: string }>();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const { data: athlete } = useAthleteProfile(athleteId ?? '');
  const { data: stats } = useWeekStats(athleteId ?? '');
  const { data: workouts } = useAssignedWorkouts(athleteId ?? '');

  const recentWorkouts = (workouts ?? []).slice(0, 5);
  const initials = `${athlete?.first_name?.charAt(0) ?? ''}${athlete?.last_name?.charAt(0) ?? ''}`;

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity onPress={() => router.back()} accessibilityLabel="Retour">
          <Text style={styles.backBtn}>{'← Retour'}</Text>
        </TouchableOpacity>

        {/* Header */}
        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={[styles.name, isDark && styles.textDark]}>
            {athlete?.first_name} {athlete?.last_name}
          </Text>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          <View style={[styles.statCard, isDark && styles.cardDark]}>
            <Text style={[styles.statValue, { color: '#0EA5E9' }]}>
              {stats?.completedWorkouts ?? 0}/{stats?.totalWorkouts ?? 0}
            </Text>
            <Text style={[styles.statLabel, isDark && styles.labelDark]}>{STRINGS.sessions}</Text>
          </View>
          <View style={[styles.statCard, isDark && styles.cardDark]}>
            <Text style={[styles.statValue, { color: '#22C55E' }]}>
              {(stats?.totalHours ?? 0).toFixed(1)}h
            </Text>
            <Text style={[styles.statLabel, isDark && styles.labelDark]}>{STRINGS.hours}</Text>
          </View>
          <View style={[styles.statCard, isDark && styles.cardDark]}>
            <Text style={[styles.statValue, { color: '#F97316' }]}>
              {stats?.compliance ?? 0}%
            </Text>
            <Text style={[styles.statLabel, isDark && styles.labelDark]}>{STRINGS.compliance}</Text>
          </View>
        </View>

        {/* Per-sport summary */}
        <View style={[styles.sportSummary, isDark && styles.cardDark]}>
          {(['swimming', 'cycling', 'running'] as const).map((sport) => {
            const d = stats?.sportStats?.[sport]?.distance ?? 0;
            return (
              <View key={sport} style={styles.sportLine}>
                <Text style={styles.sportIcon}>{SPORT_ICONS[sport]}</Text>
                <View style={[styles.sportBar, { backgroundColor: SPORT_COLORS[sport] + '20' }]}>
                  <View style={[styles.sportBarFill, { backgroundColor: SPORT_COLORS[sport], width: `${Math.min(100, d / 100)}%` }]} />
                </View>
                <Text style={[styles.sportDistText, { color: SPORT_COLORS[sport] }]}>
                  {d >= 1000 ? `${(d / 1000).toFixed(1)}km` : `${Math.round(d)}m`}
                </Text>
              </View>
            );
          })}
        </View>

        {/* Quick Actions */}
        <View style={styles.actionRow}>
          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => router.push(`/(coach)/athletes/${athleteId}/assign`)}
            accessibilityLabel={STRINGS.assign}
          >
            <Text style={styles.primaryBtnText}>{STRINGS.assign}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.secondaryBtn, isDark && { borderColor: '#374151' }]}
            onPress={() => router.push(`/(coach)/athletes/${athleteId}/calendar`)}
            accessibilityLabel={STRINGS.viewCalendar}
          >
            <Text style={styles.secondaryBtnText}>{STRINGS.viewCalendar}</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Workouts */}
        <Text style={[styles.sectionTitle, isDark && styles.textDark]}>{STRINGS.recentWorkouts}</Text>
        {recentWorkouts.length === 0 ? (
          <Text style={[styles.emptyText, isDark && styles.labelDark]}>{STRINGS.noWorkouts}</Text>
        ) : (
          recentWorkouts.map((w) => {
            const sport = w.workout_templates?.sport ?? 'running';
            const st = STATUS_LABELS[w.status] ?? STATUS_LABELS.upcoming;
            return (
              <View key={w.id} style={[styles.workoutRow, isDark && styles.cardDark, { borderLeftColor: SPORT_COLORS[sport] ?? '#94A3B8' }]}>
                <Text style={styles.wIcon}>{SPORT_ICONS[sport] ?? '\u{1F3C3}'}</Text>
                <View style={styles.wInfo}>
                  <Text style={[styles.wName, isDark && styles.textDark]} numberOfLines={1}>
                    {w.workout_templates?.name ?? 'Entraînement'}
                  </Text>
                  <Text style={[styles.wDate, isDark && styles.labelDark]}>{w.scheduled_date}</Text>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: st.color + '20' }]}>
                  <Text style={[styles.statusText, { color: st.color }]}>{st.label}</Text>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  containerDark: { backgroundColor: '#000' },
  content: { padding: 20, gap: 16 },
  backBtn: { color: '#0EA5E9', fontSize: 16, fontWeight: '600' },
  textDark: { color: '#F9FAFB' },
  labelDark: { color: '#9CA3AF' },
  profileHeader: { alignItems: 'center', paddingVertical: 16 },
  avatar: { width: 72, height: 72, borderRadius: 36, backgroundColor: '#0EA5E9', justifyContent: 'center', alignItems: 'center', marginBottom: 8 },
  avatarText: { color: '#fff', fontSize: 24, fontWeight: '700' },
  name: { fontSize: 22, fontWeight: '800', color: '#111827' },
  statsRow: { flexDirection: 'row', gap: 10 },
  statCard: {
    flex: 1, backgroundColor: '#fff', borderRadius: 16, padding: 14, alignItems: 'center',
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  cardDark: { backgroundColor: '#1C1C1E' },
  statValue: { fontSize: 20, fontWeight: '800' },
  statLabel: { fontSize: 11, fontWeight: '600', color: '#6B7280', marginTop: 4 },
  sportSummary: { backgroundColor: '#fff', borderRadius: 16, padding: 16, gap: 10 },
  sportLine: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  sportIcon: { fontSize: 18 },
  sportBar: { flex: 1, height: 10, borderRadius: 5, overflow: 'hidden' },
  sportBarFill: { height: '100%', borderRadius: 5 },
  sportDistText: { fontSize: 13, fontWeight: '700', width: 60, textAlign: 'right' },
  actionRow: { flexDirection: 'row', gap: 10 },
  primaryBtn: { flex: 1, height: 48, backgroundColor: '#0EA5E9', borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  primaryBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  secondaryBtn: { flex: 1, height: 48, borderRadius: 12, borderWidth: 2, borderColor: '#E5E7EB', justifyContent: 'center', alignItems: 'center' },
  secondaryBtnText: { color: '#0EA5E9', fontSize: 15, fontWeight: '600' },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#111827' },
  emptyText: { fontSize: 14, color: '#9CA3AF' },
  workoutRow: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12,
    borderLeftWidth: 4, padding: 12, gap: 10,
  },
  wIcon: { fontSize: 18 },
  wInfo: { flex: 1 },
  wName: { fontSize: 14, fontWeight: '600', color: '#111827' },
  wDate: { fontSize: 12, color: '#6B7280' },
  statusBadge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 99 },
  statusText: { fontSize: 11, fontWeight: '600' },
});
