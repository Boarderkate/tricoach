import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, useColorScheme, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';

const SPORTS = [
  { label: 'Natation', icon: '\u{1F3CA}', color: '#0EA5E9' },
  { label: 'Cyclisme', icon: '\u{1F6B4}', color: '#22C55E' },
  { label: 'Course à pied', icon: '\u{1F3C3}', color: '#F97316' },
];

export default function SportColorsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const router = useRouter();

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity onPress={() => router.back()} accessibilityLabel="Retour">
          <Text style={styles.backBtn}>{'← Retour'}</Text>
        </TouchableOpacity>
        <Text style={[styles.title, isDark && styles.textDark]}>Couleurs par sport</Text>

        {SPORTS.map((sport) => (
          <View key={sport.label} style={[styles.card, isDark && styles.cardDark]}>
            <Text style={styles.icon}>{sport.icon}</Text>
            <Text style={[styles.label, isDark && styles.textDark]}>{sport.label}</Text>
            <View style={[styles.colorSwatch, { backgroundColor: sport.color }]} />
            <Text style={[styles.colorCode, isDark && styles.labelDark]}>{sport.color}</Text>
          </View>
        ))}

        <View style={styles.comingSoon}>
          <Text style={[styles.comingSoonText, isDark && styles.labelDark]}>Personnalisation à venir</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  containerDark: { backgroundColor: '#000' },
  content: { padding: 20, gap: 12 },
  backBtn: { color: '#0EA5E9', fontSize: 16, fontWeight: '600', marginBottom: 8 },
  title: { fontSize: 24, fontWeight: '800', color: '#111827', marginBottom: 8 },
  textDark: { color: '#F9FAFB' },
  labelDark: { color: '#9CA3AF' },
  card: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
    borderRadius: 12, padding: 16, gap: 12,
  },
  cardDark: { backgroundColor: '#1C1C1E' },
  icon: { fontSize: 24 },
  label: { flex: 1, fontSize: 16, fontWeight: '600', color: '#111827' },
  colorSwatch: { width: 32, height: 32, borderRadius: 8 },
  colorCode: { fontSize: 13, fontFamily: 'monospace', color: '#6B7280' },
  comingSoon: { padding: 24, alignItems: 'center' },
  comingSoonText: { fontSize: 15, color: '#9CA3AF', fontStyle: 'italic' },
});
