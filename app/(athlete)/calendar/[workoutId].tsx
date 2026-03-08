import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  useColorScheme,
  SafeAreaView,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMarkWorkoutCompleted } from '../../../src/hooks/useWorkouts';

const ZONE_COLORS: Record<number, string> = {
  1: '#94A3B8', 2: '#3B82F6', 3: '#22C55E', 4: '#EAB308',
  5: '#F97316', 6: '#EF4444', 7: '#7C3AED',
};

const STATUS_LABELS: Record<string, string> = {
  upcoming: 'À venir',
  completed: 'Réalisé',
  skipped: 'Manqué',
  in_progress: 'En cours',
};

export default function WorkoutDetailScreen() {
  const { workoutId } = useLocalSearchParams<{ workoutId: string }>();
  const router = useRouter();
  const markCompleted = useMarkWorkoutCompleted();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const [rpe, setRpe] = useState('');
  const [feedback, setFeedback] = useState('');

  const handleComplete = () => {
    if (!workoutId) return;
    const rpeVal = parseInt(rpe, 10);
    markCompleted.mutate(
      { id: workoutId, feedback: { rpe: isNaN(rpeVal) ? 5 : rpeVal, athlete_feedback: feedback } },
      { onSuccess: () => router.back() }
    );
  };

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity onPress={() => router.back()} accessibilityLabel="Retour">
          <Text style={styles.backBtn}>{'← Retour'}</Text>
        </TouchableOpacity>

        <Text style={[styles.title, isDark && styles.textDark]}>
          Détail de l'entraînement
        </Text>

        <Text style={[styles.label, isDark && styles.labelDark]}>
          ID: {workoutId}
        </Text>

        <View style={styles.section}>
          <Text style={[styles.sectionTitle, isDark && styles.textDark]}>
            Marquer comme réalisé
          </Text>

          <Text style={[styles.label, isDark && styles.labelDark]}>RPE (1-10)</Text>
          <TextInput
            style={[styles.input, isDark && styles.inputDark]}
            value={rpe}
            onChangeText={setRpe}
            keyboardType="numeric"
            placeholder="7"
            placeholderTextColor="#9CA3AF"
            accessibilityLabel="RPE"
          />

          <Text style={[styles.label, isDark && styles.labelDark]}>Commentaire</Text>
          <TextInput
            style={[styles.input, styles.textArea, isDark && styles.inputDark]}
            value={feedback}
            onChangeText={setFeedback}
            placeholder="Comment s'est passé l'entraînement ?"
            placeholderTextColor="#9CA3AF"
            multiline
            accessibilityLabel="Feedback"
          />

          <TouchableOpacity
            style={styles.completeBtn}
            onPress={handleComplete}
            disabled={markCompleted.isPending}
            accessibilityLabel="Marquer comme réalisé"
          >
            <Text style={styles.completeBtnText}>
              {markCompleted.isPending ? 'Enregistrement...' : 'Marquer comme réalisé'}
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  containerDark: { backgroundColor: '#000' },
  content: { padding: 20 },
  backBtn: { color: '#0EA5E9', fontSize: 16, fontWeight: '600', marginBottom: 16 },
  title: { fontSize: 24, fontWeight: '800', color: '#111827', marginBottom: 16 },
  textDark: { color: '#F9FAFB' },
  label: { fontSize: 14, fontWeight: '600', color: '#374151', marginBottom: 6 },
  labelDark: { color: '#9CA3AF' },
  section: { marginTop: 24, gap: 8 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: '#111827', marginBottom: 8 },
  input: {
    height: 44, borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 10,
    paddingHorizontal: 12, fontSize: 14, color: '#111827', backgroundColor: '#fff',
  },
  inputDark: { borderColor: '#374151', backgroundColor: '#1F2937', color: '#F9FAFB' },
  textArea: { height: 88, textAlignVertical: 'top', paddingTop: 12 },
  completeBtn: {
    height: 48, backgroundColor: '#22C55E', borderRadius: 12,
    justifyContent: 'center', alignItems: 'center', marginTop: 8,
  },
  completeBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
