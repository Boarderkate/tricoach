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
} from 'react-native';
import { useRouter } from 'expo-router';
import { useCoachAthletes } from '../../../src/hooks/useAthletes';

const STRINGS = {
  title: 'Mes Athlètes',
  search: 'Rechercher...',
  noAthletes: "Aucun athlète. Appuyez sur + pour en ajouter.",
  sessions: 'séances',
  add: 'Ajouter un athlète',
};

export default function AthletesListScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const router = useRouter();
  const [search, setSearch] = useState('');
  const { data: athletes, refetch, isRefetching } = useCoachAthletes();

  const filtered = (athletes ?? []).filter((a) => {
    const name = `${a.athlete.first_name} ${a.athlete.last_name}`.toLowerCase();
    return name.includes(search.toLowerCase());
  });

  const renderItem = ({ item }: { item: (typeof filtered)[number] }) => {
    const initials = `${item.athlete.first_name?.charAt(0) ?? ''}${item.athlete.last_name?.charAt(0) ?? ''}`;
    return (
      <TouchableOpacity
        style={[styles.athleteCard, isDark && styles.cardDark]}
        onPress={() => router.push(`/(coach)/athletes/${item.athlete_id}`)}
        accessibilityLabel={`${item.athlete.first_name} ${item.athlete.last_name}`}
      >
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>{initials}</Text>
        </View>
        <View style={styles.info}>
          <Text style={[styles.name, isDark && styles.textDark]}>
            {item.athlete.first_name} {item.athlete.last_name}
          </Text>
          <Text style={[styles.meta, isDark && styles.labelDark]}>
            {item.status === 'active' ? 'Actif' : item.status}
          </Text>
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

      <TextInput
        style={[styles.searchInput, isDark && styles.searchInputDark]}
        placeholder={STRINGS.search}
        placeholderTextColor="#9CA3AF"
        value={search}
        onChangeText={setSearch}
        accessibilityLabel={STRINGS.search}
      />

      <FlatList
        data={filtered}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        onRefresh={refetch}
        refreshing={isRefetching}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Text style={[styles.emptyText, isDark && styles.labelDark]}>{STRINGS.noAthletes}</Text>
          </View>
        }
      />

      {/* FAB */}
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/(coach)/athletes/add')}
        accessibilityLabel={STRINGS.add}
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
  searchInput: {
    marginHorizontal: 20, marginVertical: 12, height: 44, borderRadius: 10,
    paddingHorizontal: 16, fontSize: 15, backgroundColor: '#fff', color: '#111827',
    borderWidth: 1, borderColor: '#E5E7EB',
  },
  searchInputDark: { backgroundColor: '#1F2937', borderColor: '#374151', color: '#F9FAFB' },
  list: { padding: 16, gap: 10 },
  athleteCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
    borderRadius: 16, padding: 16, gap: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  cardDark: { backgroundColor: '#1C1C1E' },
  avatar: {
    width: 48, height: 48, borderRadius: 24, backgroundColor: '#0EA5E9',
    justifyContent: 'center', alignItems: 'center',
  },
  avatarText: { color: '#fff', fontSize: 16, fontWeight: '700' },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: '600', color: '#111827' },
  meta: { fontSize: 13, color: '#6B7280', marginTop: 2 },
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
