import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
  useColorScheme,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useWorkoutBuilderStore } from '../../../src/stores/workoutBuilderStore';
import { useCreateTemplate, useSaveSegments } from '../../../src/hooks/useWorkouts';
import { useCoachAthletes } from '../../../src/hooks/useAthletes';
import { useAuthStore } from '../../../src/stores/authStore';
import { assignmentsApi } from '../../../src/services/api/assignments';

// ---------- Constants ----------

type SportType = 'swimming' | 'cycling' | 'running';
type TargetMode = 'pace' | 'hr' | 'power';

const SPORT_OPTIONS: { key: SportType; label: string; icon: string; color: string }[] = [
  { key: 'swimming', label: 'Natation', icon: '\u{1F3CA}', color: '#0EA5E9' },
  { key: 'cycling', label: 'Vélo', icon: '\u{1F6B4}', color: '#22C55E' },
  { key: 'running', label: 'Course', icon: '\u{1F3C3}', color: '#F97316' },
];

const TARGET_MODES: { key: TargetMode; label: string }[] = [
  { key: 'pace', label: 'Allure' },
  { key: 'hr', label: 'FC' },
  { key: 'power', label: 'Puissance' },
];

const TAG_OPTIONS = [
  { key: 'warmup', label: 'Échauffement', color: '#22C55E' },
  { key: 'main', label: 'Corps', color: '#3B82F6' },
  { key: 'interval', label: 'Intervalle', color: '#F97316' },
  { key: 'threshold', label: 'Seuil', color: '#EF4444' },
  { key: 'endurance', label: 'Endurance', color: '#0EA5E9' },
  { key: 'recovery', label: 'Récupération', color: '#94A3B8' },
  { key: 'cooldown', label: 'Retour au calme', color: '#8B5CF6' },
] as const;

const ZONE_COLORS: Record<number, string> = {
  1: '#94A3B8', 2: '#3B82F6', 3: '#22C55E', 4: '#EAB308',
  5: '#F97316', 6: '#EF4444', 7: '#7C3AED',
};

const ZONE_NAMES: Record<number, string> = {
  1: 'Récup', 2: 'Endurance', 3: 'Tempo', 4: 'Seuil',
  5: 'VO2max', 6: 'Anaérobie', 7: 'Sprint',
};

const INTENSITY_OPTIONS = ['easy', 'moderate', 'hard', 'very_hard', 'max'] as const;
const INTENSITY_LABELS: Record<string, string> = {
  easy: 'Facile', moderate: 'Modéré', hard: 'Difficile', very_hard: 'Très dur', max: 'Max',
};

const STRINGS = {
  title: 'Créer un entraînement',
  name: 'Nom de l\'entraînement',
  description: 'Description (optionnel)',
  sport: 'Sport',
  targetMode: 'Mode de ciblage',
  intensity: 'Intensité globale',
  segments: 'Segments',
  addSegment: '+ Segment',
  addRepeat: '+ Bloc répétition',
  visualization: 'Visualisation',
  save: 'Sauvegarder',
  assignToAthletes: 'Assigner aux athlètes',
  estimatedDuration: 'Durée estimée',
  estimatedDistance: 'Distance estimée',
  zone: 'Zone',
  duration: 'Durée (s)',
  distance: 'Distance (m)',
  label: 'Nom du segment',
  notes: 'Notes',
  repeatCount: 'Répétitions',
  duplicate: 'Copier',
  delete: 'Supprimer',
  noSegments: 'Ajoutez des segments pour construire l\'entraînement',
  saved: 'Template sauvegardé !',
  error: 'Erreur',
  assignTitle: 'Assigner l\'entraînement',
  assignDate: 'Date (AAAA-MM-JJ)',
  assignNotes: 'Notes coach',
  assign: 'Assigner',
  cancel: 'Annuler',
  assigned: 'Entraînement assigné !',
};

// ---------- Main Component ----------

export default function WorkoutBuilderScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const router = useRouter();
  const profile = useAuthStore((s) => s.profile);

  const store = useWorkoutBuilderStore();
  const createTemplate = useCreateTemplate();
  const saveSegments = useSaveSegments();

  // Assignment modal state
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignDate, setAssignDate] = useState(new Date().toISOString().split('T')[0]);
  const [assignNotes, setAssignNotes] = useState('');
  const [selectedAthleteIds, setSelectedAthleteIds] = useState<string[]>([]);
  const { data: athletes } = useCoachAthletes();

  const handleSave = useCallback(async () => {
    if (!store.name.trim() || !profile) {
      Alert.alert(STRINGS.error, 'Donnez un nom à l\'entraînement');
      return;
    }
    try {
      const template = await createTemplate.mutateAsync({
        coach_id: profile.id,
        name: store.name,
        sport: store.sport,
        description: store.description || null,
        estimated_duration_min: store.getEstimatedDuration() || null,
        estimated_distance_m: store.getEstimatedDistance() || null,
        intensity: store.intensity,
        tags: null,
      });

      if (store.segments.length > 0) {
        await saveSegments.mutateAsync({
          templateId: template.id,
          segments: store.segments.map((seg) => ({
            template_id: template.id,
            parent_repeat_id: seg.parentRepeatId,
            sort_order: seg.sortOrder,
            is_repeat_block: seg.isRepeatBlock,
            repeat_count: seg.repeatCount,
            target_type: seg.targetType,
            target_zone: seg.targetZone,
            target_pace_min: seg.targetPaceMin,
            target_pace_max: seg.targetPaceMax,
            target_power_min: seg.targetPowerMin,
            target_power_max: seg.targetPowerMax,
            target_hr_min: seg.targetHrMin,
            target_hr_max: seg.targetHrMax,
            duration_type: seg.durationType,
            duration_seconds: seg.durationSeconds,
            distance_meters: seg.distanceMeters,
            tag: seg.tag,
            label: seg.label || null,
            notes: seg.notes || null,
          })),
        });
      }

      Alert.alert(STRINGS.saved);
      store.reset();
      router.back();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erreur de sauvegarde';
      Alert.alert(STRINGS.error, msg);
    }
  }, [store, profile, createTemplate, saveSegments, router]);

  const handleAssign = useCallback(async () => {
    if (selectedAthleteIds.length === 0 || !profile) return;
    try {
      // Save template first if not saved
      let templateId = store.templateId;
      if (!templateId) {
        const template = await createTemplate.mutateAsync({
          coach_id: profile.id,
          name: store.name,
          sport: store.sport,
          description: store.description || null,
          estimated_duration_min: store.getEstimatedDuration() || null,
          estimated_distance_m: store.getEstimatedDistance() || null,
          intensity: store.intensity,
          tags: null,
        });
        templateId = template.id;
      }

      await assignmentsApi.assignWorkoutToAthletes({
        templateId,
        coachId: profile.id,
        athleteIds: selectedAthleteIds,
        scheduledDate: assignDate,
        coachNotes: assignNotes || undefined,
        segmentsSnapshot: store.segments,
      });

      Alert.alert(STRINGS.assigned);
      setShowAssignModal(false);
      store.reset();
      router.back();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Erreur d'assignation";
      Alert.alert(STRINGS.error, msg);
    }
  }, [selectedAthleteIds, profile, store, createTemplate, assignDate, assignNotes, router]);

  const addNewSegment = useCallback(() => {
    store.addSegment({
      parentRepeatId: null,
      isRepeatBlock: false,
      repeatCount: 1,
      targetType: 'pace_zone',
      targetZone: 2,
      targetPaceMin: null,
      targetPaceMax: null,
      targetPowerMin: null,
      targetPowerMax: null,
      targetHrMin: null,
      targetHrMax: null,
      durationType: 'time',
      durationSeconds: 600,
      distanceMeters: null,
      tag: 'main',
      label: '',
      notes: '',
    });
  }, [store]);

  const estDuration = store.getEstimatedDuration();
  const estDistance = store.getEstimatedDistance();

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {/* Header */}
        <View style={styles.headerRow}>
          <TouchableOpacity onPress={() => { store.reset(); router.back(); }} accessibilityLabel="Retour">
            <Text style={styles.backBtn}>{'← Retour'}</Text>
          </TouchableOpacity>
          <Text style={[styles.title, isDark && styles.textDark]}>{STRINGS.title}</Text>
        </View>

        {/* Name */}
        <TextInput
          style={[styles.nameInput, isDark && styles.inputDark]}
          value={store.name}
          onChangeText={store.setName}
          placeholder={STRINGS.name}
          placeholderTextColor="#9CA3AF"
          accessibilityLabel={STRINGS.name}
        />

        {/* Description */}
        <TextInput
          style={[styles.descInput, isDark && styles.inputDark]}
          value={store.description}
          onChangeText={store.setDescription}
          placeholder={STRINGS.description}
          placeholderTextColor="#9CA3AF"
          multiline
          accessibilityLabel={STRINGS.description}
        />

        {/* Sport Selector */}
        <Text style={[styles.sectionLabel, isDark && styles.textDark]}>{STRINGS.sport}</Text>
        <View style={styles.sportRow}>
          {SPORT_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.key}
              style={[
                styles.sportBtn,
                store.sport === opt.key && { backgroundColor: opt.color, borderColor: opt.color },
                isDark && styles.sportBtnDark,
              ]}
              onPress={() => store.setSport(opt.key)}
              accessibilityLabel={opt.label}
            >
              <Text style={styles.sportBtnIcon}>{opt.icon}</Text>
              <Text style={[styles.sportBtnLabel, store.sport === opt.key && { color: '#fff' }]}>{opt.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Target Mode */}
        <Text style={[styles.sectionLabel, isDark && styles.textDark]}>{STRINGS.targetMode}</Text>
        <View style={styles.modeRow}>
          {TARGET_MODES.map((m) => (
            <TouchableOpacity
              key={m.key}
              style={[styles.modeBtn, store.targetMode === m.key && styles.modeBtnActive]}
              onPress={() => store.setTargetMode(m.key)}
              accessibilityLabel={m.label}
            >
              <Text style={[styles.modeBtnText, store.targetMode === m.key && styles.modeBtnTextActive]}>{m.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Intensity */}
        <Text style={[styles.sectionLabel, isDark && styles.textDark]}>{STRINGS.intensity}</Text>
        <View style={styles.intensityRow}>
          {INTENSITY_OPTIONS.map((level) => (
            <TouchableOpacity
              key={level}
              style={[styles.intensityBtn, store.intensity === level && styles.intensityBtnActive]}
              onPress={() => store.setIntensity(level)}
              accessibilityLabel={INTENSITY_LABELS[level]}
            >
              <Text style={[styles.intensityBtnText, store.intensity === level && styles.intensityBtnTextActive]}>
                {INTENSITY_LABELS[level]}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Segments */}
        <Text style={[styles.sectionLabel, isDark && styles.textDark]}>{STRINGS.segments}</Text>

        {store.segments.length === 0 && (
          <Text style={[styles.emptyText, isDark && styles.labelDark]}>{STRINGS.noSegments}</Text>
        )}

        {store.segments.map((seg) => (
          <SegmentCard
            key={seg.id}
            segment={seg}
            isDark={isDark}
            onUpdate={(updates) => store.updateSegment(seg.id, updates)}
            onDuplicate={() => store.duplicateSegment(seg.id)}
            onDelete={() => store.removeSegment(seg.id)}
            onToggleExpand={() => store.toggleSegmentExpand(seg.id)}
          />
        ))}

        <View style={styles.addBtnsRow}>
          <TouchableOpacity style={styles.addBtn} onPress={addNewSegment} accessibilityLabel={STRINGS.addSegment}>
            <Text style={styles.addBtnText}>{STRINGS.addSegment}</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.addBtn, styles.addRepeatBtn]}
            onPress={() => store.addRepeatBlock(3)}
            accessibilityLabel={STRINGS.addRepeat}
          >
            <Text style={styles.addBtnText}>{STRINGS.addRepeat}</Text>
          </TouchableOpacity>
        </View>

        {/* Visualization Chart */}
        {store.segments.length > 0 && (
          <View style={[styles.chartContainer, isDark && styles.cardDark]}>
            <Text style={[styles.sectionLabel, isDark && styles.textDark]}>{STRINGS.visualization}</Text>
            <View style={styles.chart}>
              {store.segments
                .filter((s) => !s.isRepeatBlock)
                .map((seg) => {
                  const zone = seg.targetZone ?? 2;
                  const height = (zone / 7) * 100;
                  const color = ZONE_COLORS[zone] ?? '#94A3B8';
                  const width = seg.durationSeconds
                    ? Math.max(20, (seg.durationSeconds / 60) * 4)
                    : seg.distanceMeters
                      ? Math.max(20, (seg.distanceMeters / 100) * 4)
                      : 30;
                  return (
                    <View key={seg.id} style={styles.barWrapper}>
                      <View style={[styles.bar, { height: `${height}%`, width, backgroundColor: color }]} />
                      <Text style={styles.barLabel}>Z{zone}</Text>
                    </View>
                  );
                })}
            </View>
          </View>
        )}

        {/* Footer */}
        <View style={[styles.footer, isDark && styles.cardDark]}>
          <View style={styles.estimatesRow}>
            <Text style={[styles.estimateText, isDark && styles.textDark]}>
              {STRINGS.estimatedDuration}: {estDuration > 0 ? `${estDuration}min` : '-'}
            </Text>
            <Text style={[styles.estimateText, isDark && styles.textDark]}>
              {STRINGS.estimatedDistance}: {estDistance > 0 ? (estDistance >= 1000 ? `${(estDistance / 1000).toFixed(1)}km` : `${estDistance}m`) : '-'}
            </Text>
          </View>

          <TouchableOpacity style={styles.saveBtn} onPress={handleSave} accessibilityLabel={STRINGS.save}>
            <Text style={styles.saveBtnText}>{STRINGS.save}</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.assignBtn}
            onPress={() => setShowAssignModal(true)}
            accessibilityLabel={STRINGS.assignToAthletes}
          >
            <Text style={styles.assignBtnText}>{STRINGS.assignToAthletes}</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Assignment Modal */}
      <Modal visible={showAssignModal} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isDark && styles.cardDark]}>
            <Text style={[styles.modalTitle, isDark && styles.textDark]}>{STRINGS.assignTitle}</Text>

            <FlatList
              data={athletes ?? []}
              keyExtractor={(item) => item.athlete_id}
              style={styles.athleteList}
              renderItem={({ item }) => {
                const selected = selectedAthleteIds.includes(item.athlete_id);
                return (
                  <TouchableOpacity
                    style={[styles.athleteRow, selected && styles.athleteRowSelected]}
                    onPress={() => {
                      setSelectedAthleteIds((prev) =>
                        selected ? prev.filter((id) => id !== item.athlete_id) : [...prev, item.athlete_id]
                      );
                    }}
                    accessibilityLabel={`${item.athlete.first_name} ${item.athlete.last_name}`}
                  >
                    <View style={[styles.checkbox, selected && styles.checkboxSelected]}>
                      {selected && <Text style={styles.checkmark}>{'✓'}</Text>}
                    </View>
                    <Text style={[styles.athleteName, isDark && styles.textDark]}>
                      {item.athlete.first_name} {item.athlete.last_name}
                    </Text>
                  </TouchableOpacity>
                );
              }}
            />

            <TextInput
              style={[styles.modalInput, isDark && styles.inputDark]}
              value={assignDate}
              onChangeText={setAssignDate}
              placeholder={STRINGS.assignDate}
              placeholderTextColor="#9CA3AF"
              accessibilityLabel={STRINGS.assignDate}
            />
            <TextInput
              style={[styles.modalInput, isDark && styles.inputDark]}
              value={assignNotes}
              onChangeText={setAssignNotes}
              placeholder={STRINGS.assignNotes}
              placeholderTextColor="#9CA3AF"
              multiline
              accessibilityLabel={STRINGS.assignNotes}
            />

            <View style={styles.modalBtnsRow}>
              <TouchableOpacity style={styles.modalCancelBtn} onPress={() => setShowAssignModal(false)} accessibilityLabel={STRINGS.cancel}>
                <Text style={styles.modalCancelText}>{STRINGS.cancel}</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalAssignBtn, selectedAthleteIds.length === 0 && { opacity: 0.5 }]}
                onPress={handleAssign}
                disabled={selectedAthleteIds.length === 0}
                accessibilityLabel={STRINGS.assign}
              >
                <Text style={styles.modalAssignText}>{STRINGS.assign}</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

// ---------- SegmentCard Component ----------

interface SegmentCardProps {
  segment: ReturnType<typeof useWorkoutBuilderStore.getState>['segments'][number];
  isDark: boolean;
  onUpdate: (updates: Record<string, unknown>) => void;
  onDuplicate: () => void;
  onDelete: () => void;
  onToggleExpand: () => void;
}

function SegmentCard({ segment, isDark, onUpdate, onDuplicate, onDelete, onToggleExpand }: SegmentCardProps) {
  if (segment.isRepeatBlock) {
    return (
      <View style={[styles.repeatCard, isDark && styles.cardDark]}>
        <View style={styles.repeatHeader}>
          <Text style={[styles.repeatLabel, isDark && styles.textDark]}>
            Bloc répétition
          </Text>
          <TextInput
            style={[styles.repeatInput, isDark && styles.inputDark]}
            value={String(segment.repeatCount)}
            onChangeText={(v) => onUpdate({ repeatCount: parseInt(v, 10) || 1 })}
            keyboardType="numeric"
            accessibilityLabel={STRINGS.repeatCount}
          />
          <Text style={[styles.repeatX, isDark && styles.textDark]}>x</Text>
          <TouchableOpacity onPress={onDelete} accessibilityLabel={STRINGS.delete}>
            <Text style={styles.deleteIcon}>{'\u{1F5D1}'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.segmentCard, isDark && styles.cardDark]}>
      {/* Header row */}
      <TouchableOpacity style={styles.segmentHeader} onPress={onToggleExpand} accessibilityLabel="Expand segment">
        <Text style={styles.gripIcon}>{'\u{2261}'}</Text>

        {/* Tag */}
        {segment.tag && (
          <View style={[styles.tagBadge, { backgroundColor: TAG_OPTIONS.find((t) => t.key === segment.tag)?.color ?? '#94A3B8' }]}>
            <Text style={styles.tagBadgeText}>
              {TAG_OPTIONS.find((t) => t.key === segment.tag)?.label ?? segment.tag}
            </Text>
          </View>
        )}

        {/* Zone */}
        {segment.targetZone && (
          <View style={[styles.zoneBadge, { backgroundColor: ZONE_COLORS[segment.targetZone] ?? '#94A3B8' }]}>
            <Text style={styles.zoneBadgeText}>Z{segment.targetZone}</Text>
          </View>
        )}

        {/* Duration/Distance */}
        <Text style={[styles.segDuration, isDark && styles.labelDark]}>
          {segment.durationType === 'time' && segment.durationSeconds
            ? `${Math.round(segment.durationSeconds / 60)}min`
            : segment.distanceMeters
              ? `${segment.distanceMeters}m`
              : '-'}
        </Text>

        <Text style={[styles.segLabel, isDark && styles.textDark]} numberOfLines={1}>
          {segment.label || (ZONE_NAMES[segment.targetZone ?? 2] ?? 'Segment')}
        </Text>
      </TouchableOpacity>

      {/* Expanded content */}
      {segment.isExpanded && (
        <View style={styles.segmentExpanded}>
          {/* Tag selector */}
          <View style={styles.tagRow}>
            {TAG_OPTIONS.map((tag) => (
              <TouchableOpacity
                key={tag.key}
                style={[styles.tagChip, segment.tag === tag.key && { backgroundColor: tag.color }]}
                onPress={() => onUpdate({ tag: tag.key })}
                accessibilityLabel={tag.label}
              >
                <Text style={[styles.tagChipText, segment.tag === tag.key && { color: '#fff' }]}>{tag.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Zone selector */}
          <Text style={[styles.fieldLabel, isDark && styles.labelDark]}>{STRINGS.zone}</Text>
          <View style={styles.zoneRow}>
            {[1, 2, 3, 4, 5, 6, 7].map((z) => (
              <TouchableOpacity
                key={z}
                style={[
                  styles.zoneBtn,
                  { borderColor: ZONE_COLORS[z] },
                  segment.targetZone === z && { backgroundColor: ZONE_COLORS[z] },
                ]}
                onPress={() => onUpdate({ targetZone: z })}
                accessibilityLabel={`Zone ${z}`}
              >
                <Text style={[styles.zoneBtnText, segment.targetZone === z && { color: '#fff' }]}>Z{z}</Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Duration toggle */}
          <View style={styles.durationRow}>
            <TouchableOpacity
              style={[styles.durToggle, segment.durationType === 'time' && styles.durToggleActive]}
              onPress={() => onUpdate({ durationType: 'time' })}
              accessibilityLabel="Durée"
            >
              <Text style={[styles.durToggleText, segment.durationType === 'time' && styles.durToggleTextActive]}>Durée</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.durToggle, segment.durationType === 'distance' && styles.durToggleActive]}
              onPress={() => onUpdate({ durationType: 'distance' })}
              accessibilityLabel="Distance"
            >
              <Text style={[styles.durToggleText, segment.durationType === 'distance' && styles.durToggleTextActive]}>Distance</Text>
            </TouchableOpacity>
          </View>

          {segment.durationType === 'time' ? (
            <View style={styles.fieldRow}>
              <Text style={[styles.fieldLabel, isDark && styles.labelDark]}>{STRINGS.duration}</Text>
              <TextInput
                style={[styles.fieldInput, isDark && styles.inputDark]}
                value={segment.durationSeconds?.toString() ?? ''}
                onChangeText={(v) => onUpdate({ durationSeconds: parseInt(v, 10) || null })}
                keyboardType="numeric"
                accessibilityLabel={STRINGS.duration}
              />
            </View>
          ) : (
            <View style={styles.fieldRow}>
              <Text style={[styles.fieldLabel, isDark && styles.labelDark]}>{STRINGS.distance}</Text>
              <TextInput
                style={[styles.fieldInput, isDark && styles.inputDark]}
                value={segment.distanceMeters?.toString() ?? ''}
                onChangeText={(v) => onUpdate({ distanceMeters: parseInt(v, 10) || null })}
                keyboardType="numeric"
                accessibilityLabel={STRINGS.distance}
              />
            </View>
          )}

          {/* Label */}
          <TextInput
            style={[styles.fieldInputFull, isDark && styles.inputDark]}
            value={segment.label}
            onChangeText={(v) => onUpdate({ label: v })}
            placeholder={STRINGS.label}
            placeholderTextColor="#9CA3AF"
            accessibilityLabel={STRINGS.label}
          />

          {/* Notes */}
          <TextInput
            style={[styles.fieldInputFull, isDark && styles.inputDark]}
            value={segment.notes}
            onChangeText={(v) => onUpdate({ notes: v })}
            placeholder={STRINGS.notes}
            placeholderTextColor="#9CA3AF"
            multiline
            accessibilityLabel={STRINGS.notes}
          />

          {/* Actions */}
          <View style={styles.segActionsRow}>
            <TouchableOpacity style={styles.segActionBtn} onPress={onDuplicate} accessibilityLabel={STRINGS.duplicate}>
              <Text style={styles.segActionText}>{STRINGS.duplicate}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={[styles.segActionBtn, styles.segDeleteBtn]} onPress={onDelete} accessibilityLabel={STRINGS.delete}>
              <Text style={[styles.segActionText, { color: '#EF4444' }]}>{STRINGS.delete}</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}
    </View>
  );
}

// ---------- Styles ----------

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  containerDark: { backgroundColor: '#000' },
  content: { padding: 20, gap: 12, paddingBottom: 40 },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 8 },
  backBtn: { color: '#0EA5E9', fontSize: 16, fontWeight: '600' },
  title: { fontSize: 22, fontWeight: '800', color: '#111827' },
  textDark: { color: '#F9FAFB' },
  labelDark: { color: '#9CA3AF' },
  nameInput: {
    height: 52, borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12,
    paddingHorizontal: 16, fontSize: 18, fontWeight: '600', color: '#111827', backgroundColor: '#fff',
  },
  descInput: {
    height: 64, borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12,
    paddingHorizontal: 16, paddingTop: 12, fontSize: 14, color: '#111827',
    backgroundColor: '#fff', textAlignVertical: 'top',
  },
  inputDark: { borderColor: '#374151', backgroundColor: '#1F2937', color: '#F9FAFB' },
  sectionLabel: { fontSize: 14, fontWeight: '700', color: '#374151', marginTop: 4 },
  sportRow: { flexDirection: 'row', gap: 10 },
  sportBtn: {
    flex: 1, paddingVertical: 12, borderRadius: 12, borderWidth: 2,
    borderColor: '#E5E7EB', alignItems: 'center',
  },
  sportBtnDark: { borderColor: '#374151' },
  sportBtnIcon: { fontSize: 20, marginBottom: 2 },
  sportBtnLabel: { fontSize: 12, fontWeight: '600', color: '#6B7280' },
  modeRow: { flexDirection: 'row', gap: 8 },
  modeBtn: { flex: 1, paddingVertical: 10, borderRadius: 8, backgroundColor: '#E5E7EB', alignItems: 'center' },
  modeBtnActive: { backgroundColor: '#0EA5E9' },
  modeBtnText: { fontSize: 13, fontWeight: '600', color: '#6B7280' },
  modeBtnTextActive: { color: '#fff' },
  intensityRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  intensityBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 99, backgroundColor: '#E5E7EB' },
  intensityBtnActive: { backgroundColor: '#0EA5E9' },
  intensityBtnText: { fontSize: 12, fontWeight: '600', color: '#6B7280' },
  intensityBtnTextActive: { color: '#fff' },
  emptyText: { fontSize: 14, color: '#9CA3AF', textAlign: 'center', padding: 24 },

  // Segment Card
  segmentCard: {
    backgroundColor: '#fff', borderRadius: 12, overflow: 'hidden',
    shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.05, shadowRadius: 4, elevation: 2,
  },
  cardDark: { backgroundColor: '#1C1C1E' },
  segmentHeader: { flexDirection: 'row', alignItems: 'center', padding: 12, gap: 8 },
  gripIcon: { fontSize: 18, color: '#9CA3AF' },
  tagBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  tagBadgeText: { color: '#fff', fontSize: 10, fontWeight: '700' },
  zoneBadge: { paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  zoneBadgeText: { color: '#fff', fontSize: 11, fontWeight: '700', fontFamily: 'monospace' },
  segDuration: { fontSize: 13, color: '#6B7280', fontFamily: 'monospace' },
  segLabel: { flex: 1, fontSize: 14, fontWeight: '500', color: '#374151' },
  segmentExpanded: { padding: 12, paddingTop: 0, gap: 10, borderTopWidth: 1, borderTopColor: '#E5E7EB' },
  tagRow: { flexDirection: 'row', gap: 6, flexWrap: 'wrap' },
  tagChip: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 99, backgroundColor: '#F3F4F6' },
  tagChipText: { fontSize: 11, fontWeight: '600', color: '#6B7280' },
  zoneRow: { flexDirection: 'row', gap: 6 },
  zoneBtn: { width: 36, height: 36, borderRadius: 8, borderWidth: 2, justifyContent: 'center', alignItems: 'center' },
  zoneBtnText: { fontSize: 12, fontWeight: '700' },
  durationRow: { flexDirection: 'row', gap: 8 },
  durToggle: { flex: 1, paddingVertical: 8, borderRadius: 8, backgroundColor: '#F3F4F6', alignItems: 'center' },
  durToggleActive: { backgroundColor: '#0EA5E9' },
  durToggleText: { fontSize: 13, fontWeight: '600', color: '#6B7280' },
  durToggleTextActive: { color: '#fff' },
  fieldRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  fieldLabel: { fontSize: 13, fontWeight: '500', color: '#6B7280', width: 90 },
  fieldInput: {
    flex: 1, height: 40, borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 8,
    paddingHorizontal: 10, fontSize: 14, color: '#111827', backgroundColor: '#F9FAFB',
  },
  fieldInputFull: {
    height: 40, borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 8,
    paddingHorizontal: 10, fontSize: 14, color: '#111827', backgroundColor: '#F9FAFB',
  },
  segActionsRow: { flexDirection: 'row', gap: 8, justifyContent: 'flex-end' },
  segActionBtn: { paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6, backgroundColor: '#F3F4F6' },
  segDeleteBtn: { backgroundColor: '#FEF2F2' },
  segActionText: { fontSize: 12, fontWeight: '600', color: '#6B7280' },

  // Repeat block
  repeatCard: {
    backgroundColor: '#fff', borderRadius: 12, borderWidth: 2, borderStyle: 'dashed',
    borderColor: '#D1D5DB', padding: 12,
  },
  repeatHeader: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  repeatLabel: { flex: 1, fontSize: 14, fontWeight: '600', color: '#374151' },
  repeatInput: {
    width: 50, height: 36, borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 8,
    textAlign: 'center', fontSize: 16, fontWeight: '700', color: '#111827', backgroundColor: '#F9FAFB',
  },
  repeatX: { fontSize: 14, fontWeight: '600', color: '#6B7280' },
  deleteIcon: { fontSize: 18 },

  // Add buttons
  addBtnsRow: { flexDirection: 'row', gap: 10 },
  addBtn: {
    flex: 1, height: 44, borderRadius: 10, borderWidth: 2,
    borderColor: '#0EA5E9', justifyContent: 'center', alignItems: 'center',
  },
  addRepeatBtn: { borderColor: '#6B7280', borderStyle: 'dashed' },
  addBtnText: { color: '#0EA5E9', fontSize: 14, fontWeight: '600' },

  // Chart
  chartContainer: { backgroundColor: '#fff', borderRadius: 12, padding: 16 },
  chart: { flexDirection: 'row', alignItems: 'flex-end', height: 100, gap: 2 },
  barWrapper: { alignItems: 'center' },
  bar: { borderRadius: 4, minWidth: 12 },
  barLabel: { fontSize: 9, color: '#6B7280', marginTop: 2 },

  // Footer
  footer: { backgroundColor: '#fff', borderRadius: 16, padding: 16, gap: 10 },
  estimatesRow: { flexDirection: 'row', justifyContent: 'space-between' },
  estimateText: { fontSize: 13, fontWeight: '600', color: '#374151' },
  saveBtn: { height: 48, backgroundColor: '#0EA5E9', borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  assignBtn: {
    height: 48, borderRadius: 12, borderWidth: 2, borderColor: '#22C55E',
    justifyContent: 'center', alignItems: 'center',
  },
  assignBtnText: { color: '#22C55E', fontSize: 16, fontWeight: '600' },

  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  modalContent: { backgroundColor: '#fff', borderTopLeftRadius: 20, borderTopRightRadius: 20, padding: 24, maxHeight: '80%' },
  modalTitle: { fontSize: 20, fontWeight: '700', color: '#111827', marginBottom: 16 },
  athleteList: { maxHeight: 200 },
  athleteRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, gap: 10 },
  athleteRowSelected: { backgroundColor: '#E0F2FE', borderRadius: 8, paddingHorizontal: 8 },
  checkbox: {
    width: 24, height: 24, borderRadius: 6, borderWidth: 2, borderColor: '#D1D5DB',
    justifyContent: 'center', alignItems: 'center',
  },
  checkboxSelected: { backgroundColor: '#0EA5E9', borderColor: '#0EA5E9' },
  checkmark: { color: '#fff', fontSize: 14, fontWeight: '700' },
  athleteName: { fontSize: 15, fontWeight: '500', color: '#111827' },
  modalInput: {
    height: 44, borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 10,
    paddingHorizontal: 12, fontSize: 14, color: '#111827', backgroundColor: '#F9FAFB',
    marginTop: 10,
  },
  modalBtnsRow: { flexDirection: 'row', gap: 10, marginTop: 16 },
  modalCancelBtn: { flex: 1, height: 48, borderRadius: 12, borderWidth: 2, borderColor: '#E5E7EB', justifyContent: 'center', alignItems: 'center' },
  modalCancelText: { color: '#6B7280', fontSize: 15, fontWeight: '600' },
  modalAssignBtn: { flex: 1, height: 48, borderRadius: 12, backgroundColor: '#22C55E', justifyContent: 'center', alignItems: 'center' },
  modalAssignText: { color: '#fff', fontSize: 15, fontWeight: '700' },
});
