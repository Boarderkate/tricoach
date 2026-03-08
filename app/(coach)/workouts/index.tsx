import React, { useState, useMemo } from 'react';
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

const TABS = [
  { key: 'all', label: 'Tous' },
  { key: 'swimming', label: 'Natation' },
  { key: 'cycling', label: 'Vélo' },
  { key: 'running', label: 'Course' },
] as const;

const STRINGS = {
  title: 'Entraînements',
  create: 'Créer',
  noTemplates: 'Aucun template. Créez votre premier entraînement !',
  deleteConfirm: 'Supprimer ce template ?',
  cancel: 'Annuler',
  delete: 'Supprimer',
};

export default function WorkoutsListScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const router = useRouter();
  const [filter, setFilter] = useState('all');
  const { data: templates, refetch, isRefetching } = useWorkoutTemplates();
  const deleteTemplate = useDeleteTemplate();

  const filtered = useMemo(() => {
    if (!templates) return [];
    if (filter === 'all') return templates;
    return templates.filter((t) => t.sport === filter);
  }, [templates, filter]);

  const handleDelete = (id: string, name: string) => {
    Alert.alert(STRINGS.deleteConfirm, name, [
      { text: STRINGS.cancel, style: 'cancel' },
      { text: STRINGS.delete, style: 'destructive', onPress: () => deleteTemplate.mutate(id) },
    ]);
  };

  const renderItem = ({ item }: { item: (typeof filtered)[number] }) => {
    const sportColor = SPORT_COLORS[item.sport] ?? '#94A3B8';
    return (
      <TouchableOpacity
        style={[styles.card, isDark && styles.cardDark, { borderLeftColor: sportColor }]}
        onPress={() => router.push(`/(coach)/workouts/${item.id}`)}
        onLongPress={() => handleDelete(item.id, item.name)}
        accessibilityLabel={item.name}
      >
        <Text style={styles.icon}>{SPORT_ICONS[item.sport] ?? '\u{1F3C3}'}</Text>
        <View style={styles.cardInfo}>
          <Text style={[styles.cardName, isDark && styles.textDark]} numberOfLines={1}>{item.name}</Text>
          <View style={styles.metaRow}>
            {item.estimated_duration_min ? (
              <Text style={[styles.metaText, isDark && styles.labelDark]}>{item.estimated_duration_min}min</Text>
            ) : null}
            {item.estimated_distance_m ? (
              <Text style={[styles.metaText, isDark && styles.labelDark]}>
                {item.estimated_distance_m >= 1000
                  ? `${(item.estimated_distance_m / 1000).toFixed(1)}km`
                  : `${item.estimated_distance_m}m`}
              </Text>
            ) : null}
            {item.intensity ? (
              <View style={styles.intensityBadge}>
                <Text style={styles.intensityText}>{item.intensity}</Text>
              </View>
            ) : null}
          </View>
        </View>
        <Text style={[styles.chevron, isDark && styles.labelDark]}>{'›'}</Text>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <View style={styles.header}>
        <Text style={[styles.title, isDark && styles.textDark]}>{STRINGS.title}</Text>
      </View>

      {/* Sport filter tabs */}
      <View style={styles.tabsRow}>
        {TABS.map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.tab, filter === tab.key && styles.tabActive]}
            onPress={() => setFilter(tab.key)}
            accessibilityLabel={tab.label}
          >
            <Text style={[styles.tabText, filter === tab.key && styles.tabTextActive]}>{tab.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={filtered}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        onRefresh={refetch}
        refreshing={isRefetching}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyText, isDark && styles.labelDark]}>{STRINGS.noTemplates}</Text>
          </View>
        }
      />

      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/(coach)/workouts/create')}
        accessibilityLabel={STRINGS.create}
      >
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  containerDark: { backgroundColor: '#000' },
  header: { paddingHorizontal: 20, paddingTop: 16 },
  title: { fontSize: 28, fontWeight: '800', color: '#111827' },
  textDark: { color: '#F9FAFB' },
  labelDark: { color: '#9CA3AF' },
  tabsRow: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 12, gap: 8 },
  tab: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 99, backgroundColor: '#E5E7EB' },
  tabActive: { backgroundColor: '#0EA5E9' },
  tabText: { fontSize: 13, fontWeight: '600', color: '#6B7280' },
  tabTextActive: { color: '#fff' },
  list: { padding: 16, gap: 10, paddingBottom: 80 },
  card: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 16,
    borderLeftWidth: 4, padding: 16, gap: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  cardDark: { backgroundColor: '#1C1C1E' },
  icon: { fontSize: 22 },
  cardInfo: { flex: 1 },
  cardName: { fontSize: 16, fontWeight: '600', color: '#111827' },
  metaRow: { flexDirection: 'row', gap: 8, marginTop: 4, alignItems: 'center' },
  metaText: { fontSize: 13, color: '#6B7280' },
  intensityBadge: { backgroundColor: '#F3F4F6', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 99 },
  intensityText: { fontSize: 11, fontWeight: '600', color: '#6B7280', textTransform: 'capitalize' },
  chevron: { fontSize: 24, color: '#9CA3AF' },
  emptyContainer: { padding: 48, alignItems: 'center' },
  emptyText: { fontSize: 16, color: '#9CA3AF', textAlign: 'center' },
  fab: {
    position: 'absolute', bottom: 24, right: 24, width: 56, height: 56,
    borderRadius: 28, backgroundColor: '#0EA5E9', justifyContent: 'center',
    alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2, shadowRadius: 8, elevation: 8,
  },
  fabText: { color: '#fff', fontSize: 28, fontWeight: '400', marginTop: -2 },
});
