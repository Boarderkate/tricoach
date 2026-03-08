import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  useColorScheme,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const SPORT_COLORS: Record<string, string> = {
  swimming: '#0EA5E9',
  cycling: '#22C55E',
  running: '#F97316',
};

const SPORT_ICONS: Record<string, string> = {
  swimming: '\u{1F3CA}',
  cycling: '\u{1F6B4}',
  running: '\u{1F3C3}',
};

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  upcoming: { label: 'À venir', color: '#3B82F6', bg: '#EFF6FF' },
  completed: { label: 'Réalisé', color: '#22C55E', bg: '#F0FDF4' },
  skipped: { label: 'Manqué', color: '#EF4444', bg: '#FEF2F2' },
  in_progress: { label: 'En cours', color: '#F59E0B', bg: '#FFFBEB' },
};

interface WorkoutSegmentData {
  tag: string | null;
  label: string | null;
  target_zone: number | null;
  duration_seconds: number | null;
  distance_meters: number | null;
  duration_type: string;
  is_repeat_block: boolean;
  repeat_count: number;
}

interface WorkoutCardProps {
  id: string;
  name: string;
  sport: string;
  status: string;
  estimatedDurationMin: number | null;
  estimatedDistanceM: number | null;
  intensity: string | null;
  coachNotes: string | null;
  segments: WorkoutSegmentData[];
  scheduledDate: string;
  rpe: number | null;
  athleteFeedback: string | null;
  onMarkCompleted?: (id: string, rpe: number, feedback: string) => void;
  isRaceGoal?: boolean;
}

const ZONE_COLORS: Record<number, string> = {
  1: '#94A3B8', 2: '#3B82F6', 3: '#22C55E', 4: '#EAB308',
  5: '#F97316', 6: '#EF4444', 7: '#7C3AED',
};

export function WorkoutCard({
  id,
  name,
  sport,
  status,
  estimatedDurationMin,
  estimatedDistanceM,
  intensity,
  coachNotes,
  segments,
  rpe,
  athleteFeedback,
  onMarkCompleted,
  isRaceGoal,
}: WorkoutCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [feedbackRpe, setFeedbackRpe] = useState(rpe?.toString() ?? '');
  const [feedbackText, setFeedbackText] = useState(athleteFeedback ?? '');
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const statusConfig = STATUS_CONFIG[status] ?? STATUS_CONFIG.upcoming;

  const toggle = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded(!expanded);
  };

  const formatDuration = (min: number | null) => {
    if (!min) return '';
    if (min < 60) return `${min}min`;
    const h = Math.floor(min / 60);
    const m = min % 60;
    return m > 0 ? `${h}h${m.toString().padStart(2, '0')}` : `${h}h`;
  };

  const formatDistance = (m: number | null) => {
    if (!m) return '';
    if (m < 1000) return `${m}m`;
    return `${(m / 1000).toFixed(1)}km`;
  };

  return (
    <TouchableOpacity
      onPress={toggle}
      activeOpacity={0.7}
      accessibilityLabel={`${name} - ${statusConfig.label}`}
      style={[
        styles.card,
        isDark && styles.cardDark,
        { borderLeftColor: SPORT_COLORS[sport] ?? '#94A3B8' },
        isRaceGoal && styles.raceCard,
      ]}
    >
      {/* Closed state */}
      <View style={styles.header}>
        <Text style={styles.sportIcon}>{SPORT_ICONS[sport] ?? '\u{1F3C3}'}</Text>
        <View style={styles.headerInfo}>
          <Text style={[styles.name, isDark && styles.textDark]} numberOfLines={1}>
            {name}
          </Text>
          <View style={styles.meta}>
            {estimatedDurationMin ? (
              <Text style={[styles.metaText, isDark && styles.metaTextDark]}>
                {formatDuration(estimatedDurationMin)}
              </Text>
            ) : null}
            {estimatedDistanceM ? (
              <Text style={[styles.metaText, isDark && styles.metaTextDark]}>
                {formatDistance(estimatedDistanceM)}
              </Text>
            ) : null}
            {intensity ? (
              <View style={[styles.intensityBadge, { backgroundColor: getIntensityBg(intensity) }]}>
                <Text style={[styles.intensityText, { color: getIntensityColor(intensity) }]}>
                  {intensity}
                </Text>
              </View>
            ) : null}
          </View>
        </View>
        <View style={[styles.statusBadge, { backgroundColor: statusConfig.bg }]}>
          <Text style={[styles.statusText, { color: statusConfig.color }]}>
            {statusConfig.label}
          </Text>
        </View>
      </View>

      {/* Expanded state */}
      {expanded && (
        <View style={styles.expandedContent}>
          {/* Segments */}
          {segments.length > 0 && (
            <View style={styles.segmentsSection}>
              <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
                Détails
              </Text>
              {segments.map((seg, i) => (
                <View
                  key={`seg-${i}`}
                  style={[
                    styles.segmentRow,
                    seg.is_repeat_block && styles.repeatBlock,
                  ]}
                >
                  {seg.target_zone ? (
                    <View
                      style={[
                        styles.zoneDot,
                        { backgroundColor: ZONE_COLORS[seg.target_zone] ?? '#94A3B8' },
                      ]}
                    />
                  ) : (
                    <View style={styles.zoneDotEmpty} />
                  )}
                  <Text style={[styles.segmentLabel, isDark && styles.textDark]}>
                    {seg.is_repeat_block
                      ? `Répéter ${seg.repeat_count}x`
                      : seg.label ?? seg.tag ?? 'Segment'}
                  </Text>
                  <Text style={[styles.segmentDuration, isDark && styles.metaTextDark]}>
                    {seg.duration_type === 'time' && seg.duration_seconds
                      ? formatDuration(Math.round(seg.duration_seconds / 60))
                      : seg.distance_meters
                        ? formatDistance(seg.distance_meters)
                        : ''}
                  </Text>
                </View>
              ))}
            </View>
          )}

          {/* Coach notes */}
          {coachNotes ? (
            <View style={styles.notesSection}>
              <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
                Notes du coach
              </Text>
              <Text style={[styles.notesText, isDark && styles.metaTextDark]}>
                {coachNotes}
              </Text>
            </View>
          ) : null}

          {/* Mark as completed */}
          {status === 'upcoming' && onMarkCompleted && (
            <View style={styles.feedbackSection}>
              <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
                RPE (1-10)
              </Text>
              <TextInput
                style={[styles.input, isDark && styles.inputDark]}
                value={feedbackRpe}
                onChangeText={setFeedbackRpe}
                keyboardType="numeric"
                placeholder="7"
                placeholderTextColor="#9CA3AF"
                accessibilityLabel="RPE"
              />
              <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
                Commentaire
              </Text>
              <TextInput
                style={[styles.input, styles.textArea, isDark && styles.inputDark]}
                value={feedbackText}
                onChangeText={setFeedbackText}
                placeholder="Comment s'est passé l'entraînement ?"
                placeholderTextColor="#9CA3AF"
                multiline
                accessibilityLabel="Feedback"
              />
              <TouchableOpacity
                style={styles.completeButton}
                onPress={() => {
                  const rpeVal = parseInt(feedbackRpe, 10);
                  onMarkCompleted(id, isNaN(rpeVal) ? 5 : rpeVal, feedbackText);
                }}
                accessibilityLabel="Marquer comme réalisé"
              >
                <Text style={styles.completeButtonText}>
                  Marquer comme réalisé
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {/* Show existing feedback */}
          {status === 'completed' && rpe && (
            <View style={styles.feedbackDisplay}>
              <Text style={[styles.metaText, isDark && styles.metaTextDark]}>
                RPE: {rpe}/10
              </Text>
              {athleteFeedback ? (
                <Text style={[styles.metaText, isDark && styles.metaTextDark]}>
                  {athleteFeedback}
                </Text>
              ) : null}
            </View>
          )}
        </View>
      )}
    </TouchableOpacity>
  );
}

function getIntensityColor(level: string): string {
  const map: Record<string, string> = {
    easy: '#22C55E', moderate: '#3B82F6', hard: '#F97316',
    very_hard: '#EF4444', max: '#7C3AED',
  };
  return map[level] ?? '#6B7280';
}

function getIntensityBg(level: string): string {
  const map: Record<string, string> = {
    easy: '#F0FDF4', moderate: '#EFF6FF', hard: '#FFF7ED',
    very_hard: '#FEF2F2', max: '#F5F3FF',
  };
  return map[level] ?? '#F3F4F6';
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#94A3B8',
    padding: 16,
    marginHorizontal: 16,
    marginVertical: 6,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 3,
  },
  cardDark: { backgroundColor: '#1C1C1E' },
  raceCard: { borderLeftColor: '#EAB308', borderWidth: 1, borderColor: '#EAB308' },
  header: { flexDirection: 'row', alignItems: 'center' },
  sportIcon: { fontSize: 24, marginRight: 12 },
  headerInfo: { flex: 1 },
  name: { fontSize: 16, fontWeight: '600', color: '#111827', marginBottom: 4 },
  textDark: { color: '#F9FAFB' },
  meta: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  metaText: { fontSize: 13, color: '#6B7280' },
  metaTextDark: { color: '#9CA3AF' },
  intensityBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99 },
  intensityText: { fontSize: 11, fontWeight: '600', textTransform: 'capitalize' },
  statusBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99 },
  statusText: { fontSize: 12, fontWeight: '600' },
  expandedContent: { marginTop: 16, borderTopWidth: 1, borderTopColor: '#E5E7EB', paddingTop: 12 },
  segmentsSection: { marginBottom: 12 },
  sectionTitle: { fontSize: 13, fontWeight: '600', color: '#374151', marginBottom: 8 },
  segmentRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4 },
  repeatBlock: { backgroundColor: '#F3F4F6', borderRadius: 8, padding: 4, marginVertical: 2 },
  zoneDot: { width: 8, height: 8, borderRadius: 4, marginRight: 8 },
  zoneDotEmpty: { width: 8, height: 8, borderRadius: 4, marginRight: 8, backgroundColor: '#E5E7EB' },
  segmentLabel: { flex: 1, fontSize: 14, color: '#374151' },
  segmentDuration: { fontSize: 13, color: '#6B7280' },
  notesSection: { marginBottom: 12 },
  notesText: { fontSize: 14, color: '#6B7280', lineHeight: 20 },
  feedbackSection: { gap: 8 },
  input: {
    height: 44, borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 8,
    paddingHorizontal: 12, fontSize: 14, color: '#111827', backgroundColor: '#F9FAFB',
  },
  inputDark: { borderColor: '#374151', backgroundColor: '#1F2937', color: '#F9FAFB' },
  textArea: { height: 80, textAlignVertical: 'top', paddingTop: 12 },
  completeButton: {
    height: 44, backgroundColor: '#22C55E', borderRadius: 12,
    justifyContent: 'center', alignItems: 'center', marginTop: 4,
  },
  completeButtonText: { color: '#fff', fontSize: 15, fontWeight: '600' },
  feedbackDisplay: { gap: 4, marginTop: 8 },
});
