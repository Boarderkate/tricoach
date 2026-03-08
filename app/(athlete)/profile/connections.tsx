import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  StyleSheet,
  useColorScheme,
  SafeAreaView,
} from 'react-native';
import { useRouter } from 'expo-router';

const STRINGS = {
  title: 'Applications connectées',
  comingSoon: 'Bientôt disponible',
  notConnected: 'Non connecté',
};

const PROVIDERS = [
  { id: 'garmin', name: 'Garmin Connect', icon: '\u{231A}', color: '#000' },
  { id: 'strava', name: 'Strava', icon: '\u{1F3C3}', color: '#FC4C02' },
  { id: 'polar', name: 'Polar Flow', icon: '\u{2744}', color: '#D4213D' },
  { id: 'zwift', name: 'Zwift', icon: '\u{1F6B4}', color: '#F26522' },
];

export default function ConnectionsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const router = useRouter();

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity onPress={() => router.back()} accessibilityLabel="Retour">
          <Text style={styles.backBtn}>{'← Retour'}</Text>
        </TouchableOpacity>
        <Text style={[styles.title, isDark && styles.textDark]}>{STRINGS.title}</Text>

        {PROVIDERS.map((provider) => (
          <View key={provider.id} style={[styles.card, isDark && styles.cardDark]}>
            <View style={[styles.providerIcon, { backgroundColor: provider.color + '15' }]}>
              <Text style={styles.providerIconText}>{provider.icon}</Text>
            </View>
            <View style={styles.providerInfo}>
              <Text style={[styles.providerName, isDark && styles.textDark]}>{provider.name}</Text>
              <Text style={[styles.providerStatus, isDark && styles.labelDark]}>{STRINGS.notConnected}</Text>
            </View>
            <View style={styles.switchCol}>
              <Switch value={false} disabled trackColor={{ false: '#E5E7EB' }} accessibilityLabel={provider.name} />
              <Text style={styles.comingSoon}>{STRINGS.comingSoon}</Text>
            </View>
          </View>
        ))}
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
    borderRadius: 16, padding: 16, gap: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  cardDark: { backgroundColor: '#1C1C1E' },
  providerIcon: { width: 48, height: 48, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  providerIconText: { fontSize: 24 },
  providerInfo: { flex: 1 },
  providerName: { fontSize: 16, fontWeight: '600', color: '#111827' },
  providerStatus: { fontSize: 12, color: '#9CA3AF', marginTop: 2 },
  switchCol: { alignItems: 'center' },
  comingSoon: { fontSize: 9, color: '#9CA3AF', marginTop: 2 },
});
