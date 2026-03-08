import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  useColorScheme,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useWorkoutTemplates } from '../../../../src/hooks/useWorkouts';
import { useAuthStore } from '../../../../src/stores/authStore';
import { assignmentsApi } from '../../../../src/services/api/assignments';

const SPORT_COLORS: Record<string, string> = { swimming: '#0EA5E9', cycling: '#22C55E', running: '#F97316' };
const SPORT_ICONS: Record<string, string> = { swimming: '\u{1F3CA}', cycling: '\u{1F6B4}', running: '\u{1F3C3}' };

const STRINGS = {
  title: 'Assigner un entraînement',
  selectTemplate: 'Choisir un template',
  date: 'Date (AAAA-MM-JJ)',
  notes: 'Notes pour l\'athlète',
  assign: 'Assigner',
  cancel: 'Annuler',
  success: 'Entraînement assigné',
  error: 'Erreur',
  noTemplates: 'Aucun template. Créez-en un d\'abord.',
};

export default function AssignWorkoutScreen() {
  const { athleteId } = useLocalSearchParams<{ athleteId: string }>();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const profile = useAuthStore((s) => s.profile);
  const { data: templates } = useWorkoutTemplates();

  const [selectedTemplateId, setSelectedTemplateId] = useState<string | null>(null);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAssign = async () => {
    if (!selectedTemplateId || !athleteId || !profile) return;
    setLoading(true);
    try {
      await assignmentsApi.assignWorkoutToAthletes({
        templateId: selectedTemplateId,
        coachId: profile.id,
        athleteIds: [athleteId],
        scheduledDate: date,
        coachNotes: notes || undefined,
        segmentsSnapshot: [],
      });
      Alert.alert(STRINGS.success);
      router.back();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Impossible d'assigner";
      Alert.alert(STRINGS.error, msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <View style={styles.content}>
        <Text style={[styles.title, isDark && styles.textDark]}>{STRINGS.title}</Text>

        <Text style={[styles.label, isDark && styles.labelDark]}>{STRINGS.selectTemplate}</Text>
        <FlatList
          data={templates ?? []}
          style={styles.templateList}
          keyExtractor={(item) => item.id}
          ListEmptyComponent={<Text style={[styles.emptyText, isDark && styles.labelDark]}>{STRINGS.noTemplates}</Text>}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={[
                styles.templateCard,
                isDark && styles.cardDark,
                selectedTemplateId === item.id && styles.templateSelected,
              ]}
              onPress={() => setSelectedTemplateId(item.id)}
              accessibilityLabel={item.name}
            >
              <Text style={styles.tIcon}>{SPORT_ICONS[item.sport] ?? '\u{1F3C3}'}</Text>
              <View style={styles.tInfo}>
                <Text style={[styles.tName, isDark && styles.textDark]}>{item.name}</Text>
                <Text style={[styles.tMeta, isDark && styles.labelDark]}>
                  {item.estimated_duration_min ? `${item.estimated_duration_min}min` : ''}
                </Text>
              </View>
              {selectedTemplateId === item.id && <Text style={styles.checkmark}>{'✓'}</Text>}
            </TouchableOpacity>
          )}
        />

        <Text style={[styles.label, isDark && styles.labelDark]}>{STRINGS.date}</Text>
        <TextInput
          style={[styles.input, isDark && styles.inputDark]}
          value={date}
          onChangeText={setDate}
          placeholder="2026-03-15"
          placeholderTextColor="#9CA3AF"
          accessibilityLabel={STRINGS.date}
        />

        <Text style={[styles.label, isDark && styles.labelDark]}>{STRINGS.notes}</Text>
        <TextInput
          style={[styles.input, styles.textArea, isDark && styles.inputDark]}
          value={notes}
          onChangeText={setNotes}
          placeholder="Notes optionnelles..."
          placeholderTextColor="#9CA3AF"
          multiline
          accessibilityLabel={STRINGS.notes}
        />

        <TouchableOpacity
          style={[styles.assignBtn, (!selectedTemplateId || loading) && styles.btnDisabled]}
          onPress={handleAssign}
          disabled={!selectedTemplateId || loading}
          accessibilityLabel={STRINGS.assign}
        >
          <Text style={styles.assignBtnText}>{loading ? 'Envoi...' : STRINGS.assign}</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.back()} accessibilityLabel={STRINGS.cancel}>
          <Text style={styles.cancelText}>{STRINGS.cancel}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  containerDark: { backgroundColor: '#000' },
  content: { flex: 1, padding: 20, gap: 10 },
  title: { fontSize: 22, fontWeight: '800', color: '#111827', marginBottom: 8 },
  textDark: { color: '#F9FAFB' },
  labelDark: { color: '#9CA3AF' },
  label: { fontSize: 14, fontWeight: '600', color: '#374151' },
  templateList: { maxHeight: 240 },
  templateCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
    borderRadius: 12, padding: 12, marginBottom: 6, gap: 10, borderWidth: 2, borderColor: 'transparent',
  },
  cardDark: { backgroundColor: '#1C1C1E' },
  templateSelected: { borderColor: '#0EA5E9' },
  tIcon: { fontSize: 20 },
  tInfo: { flex: 1 },
  tName: { fontSize: 14, fontWeight: '600', color: '#111827' },
  tMeta: { fontSize: 12, color: '#6B7280' },
  checkmark: { fontSize: 18, color: '#0EA5E9', fontWeight: '700' },
  emptyText: { fontSize: 14, color: '#9CA3AF', textAlign: 'center', padding: 16 },
  input: {
    height: 44, borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 10,
    paddingHorizontal: 12, fontSize: 14, color: '#111827', backgroundColor: '#fff',
  },
  inputDark: { borderColor: '#374151', backgroundColor: '#1F2937', color: '#F9FAFB' },
  textArea: { height: 80, textAlignVertical: 'top', paddingTop: 12 },
  assignBtn: {
    height: 48, backgroundColor: '#0EA5E9', borderRadius: 12,
    justifyContent: 'center', alignItems: 'center', marginTop: 8,
  },
  btnDisabled: { opacity: 0.5 },
  assignBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  cancelText: { color: '#6B7280', fontSize: 15, textAlign: 'center', marginTop: 8 },
});
