import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  useColorScheme,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useWorkoutTemplates, useDeleteTemplate } from '../../../src/hooks/useWorkouts';

const SPORT_COLORS: Record<string, string> = { swimming: '#0EA5E9', cycling: '#22C55E', running: '#F97316' };
const SPORT_ICONS: Record<string, string> = { swimming: '\u{1F3CA}', cycling: '\u{1F6B4}', running: '\u{1F3C3}' };

export default function TemplatesManagementScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const router = useRouter();
  const { data: templates, refetch, isRefetching } = useWorkoutTemplates();
  const deleteTemplate = useDeleteTemplate();

  const handleDelete = (id: string, name: string) => {
    Alert.alert('Supprimer', `Supprimer "${name}" ?`, [
      { text: 'Annuler', style: 'cancel' },
      { text: 'Supprimer', style: 'destructive', onPress: () => deleteTemplate.mutate(id) },
    ]);
  };

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <TouchableOpacity onPress={() => router.back()} style={styles.backRow} accessibilityLabel="Retour">
        <Text style={styles.backBtn}>{'← Retour'}</Text>
      </TouchableOpacity>
      <Text style={[styles.title, isDark && styles.textDark]}>Gestion des templates</Text>

      <FlatList
        data={templates ?? []}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        onRefresh={refetch}
        refreshing={isRefetching}
        ListEmptyComponent={
          <Text style={[styles.emptyText, isDark && styles.labelDark]}>Aucun template</Text>
        }
        renderItem={({ item }) => (
          <View style={[styles.card, isDark && styles.cardDark, { borderLeftColor: SPORT_COLORS[item.sport] ?? '#94A3B8' }]}>
            <Text style={styles.icon}>{SPORT_ICONS[item.sport] ?? '\u{1F3C3}'}</Text>
            <TouchableOpacity
              style={styles.cardInfo}
              onPress={() => router.push(`/(coach)/workouts/${item.id}`)}
              accessibilityLabel={item.name}
            >
              <Text style={[styles.cardName, isDark && styles.textDark]}>{item.name}</Text>
              <Text style={[styles.cardMeta, isDark && styles.labelDark]}>
                {item.estimated_duration_min ? `${item.estimated_duration_min}min` : ''} {item.intensity ?? ''}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => handleDelete(item.id, item.name)} accessibilityLabel="Supprimer">
              <Text style={styles.deleteIcon}>{'\u{1F5D1}'}</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  containerDark: { backgroundColor: '#000' },
  backRow: { paddingHorizontal: 20, paddingTop: 12 },
  backBtn: { color: '#0EA5E9', fontSize: 16, fontWeight: '600' },
  title: { fontSize: 24, fontWeight: '800', color: '#111827', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
  textDark: { color: '#F9FAFB' },
  labelDark: { color: '#9CA3AF' },
  list: { padding: 16, gap: 8 },
  card: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 12,
    borderLeftWidth: 4, padding: 14, gap: 10,
  },
  cardDark: { backgroundColor: '#1C1C1E' },
  icon: { fontSize: 20 },
  cardInfo: { flex: 1 },
  cardName: { fontSize: 15, fontWeight: '600', color: '#111827' },
  cardMeta: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  deleteIcon: { fontSize: 18, padding: 4 },
  emptyText: { fontSize: 15, color: '#9CA3AF', textAlign: 'center', padding: 32 },
});
