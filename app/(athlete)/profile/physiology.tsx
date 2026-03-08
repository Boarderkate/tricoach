import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  useColorScheme,
  SafeAreaView,
  LayoutAnimation,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../../src/hooks/useAuth';
import { usePhysiology } from '../../../src/hooks/usePhysiology';

const ZONE_COLORS: Record<number, string> = {
  1: '#94A3B8', 2: '#3B82F6', 3: '#22C55E', 4: '#EAB308',
  5: '#F97316', 6: '#EF4444', 7: '#7C3AED',
};

const ZONE_NAMES: Record<number, string> = {
  1: 'Récupération', 2: 'Endurance', 3: 'Tempo', 4: 'Seuil',
  5: 'VO2max', 6: 'Anaérobie', 7: 'Sprint',
};

const SPORT_SECTIONS = [
  { key: 'swimming', icon: '\u{1F3CA}', label: 'Natation', color: '#0EA5E9' },
  { key: 'cycling', icon: '\u{1F6B4}', label: 'Cyclisme', color: '#22C55E' },
  { key: 'running', icon: '\u{1F3C3}', label: 'Course à pied', color: '#F97316' },
] as const;

function formatPace(seconds: number | null): string {
  if (!seconds) return '-';
  const min = Math.floor(seconds / 60);
  const sec = Math.round(seconds % 60);
  return `${min}:${sec.toString().padStart(2, '0')}`;
}

export default function PhysiologyScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { profile } = useAuth();
  const { data } = usePhysiology(profile?.id ?? '');
  const [expanded, setExpanded] = useState<string | null>('running');
  const router = useRouter();

  const toggle = (key: string) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded((prev) => (prev === key ? null : key));
  };

  const renderZoneBar = (zone: number, min: number | string, max: number | string, unit: string = '') => (
    <View key={zone} style={styles.zoneRow}>
      <View style={[styles.zoneBadge, { backgroundColor: ZONE_COLORS[zone] }]}>
        <Text style={styles.zoneBadgeText}>Z{zone}</Text>
      </View>
      <Text style={[styles.zoneName, isDark && styles.textDark]}>{ZONE_NAMES[zone] ?? `Zone ${zone}`}</Text>
      <Text style={[styles.zoneRange, isDark && styles.labelDark]}>
        {min}{unit} - {max}{unit}
      </Text>
    </View>
  );

  const renderHRZones = (zones: Record<string, [number, number]> | null) => {
    if (!zones) return <Text style={[styles.noData, isDark && styles.labelDark]}>Pas de données</Text>;
    return Object.entries(zones).map(([key, [min, max]]) => {
      const zoneNum = parseInt(key.replace('z', ''), 10);
      return renderZoneBar(zoneNum, min, max, ' bpm');
    });
  };

  const renderPaceZones = (zones: Record<string, [number, number]> | null) => {
    if (!zones) return <Text style={[styles.noData, isDark && styles.labelDark]}>Pas de données</Text>;
    return Object.entries(zones).map(([key, [min, max]]) => {
      const zoneNum = parseInt(key.replace('z', ''), 10);
      return renderZoneBar(zoneNum, formatPace(min), formatPace(max), '/km');
    });
  };

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <ScrollView contentContainerStyle={styles.content}>
        <TouchableOpacity onPress={() => router.back()} accessibilityLabel="Retour">
          <Text style={styles.backBtn}>{'← Retour'}</Text>
        </TouchableOpacity>
        <Text style={[styles.title, isDark && styles.textDark]}>Données physiologiques</Text>

        {SPORT_SECTIONS.map((sport) => {
          const isExpanded = expanded === sport.key;
          const sportData = data?.[sport.key as keyof typeof data];

          return (
            <View key={sport.key}>
              <TouchableOpacity
                style={[styles.sportHeader, { borderLeftColor: sport.color }, isDark && styles.cardDark]}
                onPress={() => toggle(sport.key)}
                accessibilityLabel={sport.label}
              >
                <Text style={styles.sportIcon}>{sport.icon}</Text>
                <Text style={[styles.sportLabel, isDark && styles.textDark]}>{sport.label}</Text>
                <Text style={[styles.chevron, isDark && styles.labelDark]}>{isExpanded ? '▾' : '▸'}</Text>
              </TouchableOpacity>

              {isExpanded && sportData && (
                <View style={[styles.sportContent, isDark && styles.cardDark]}>
                  {/* Key metrics */}
                  <View style={styles.metricsRow}>
                    {sportData.hr_max ? (
                      <View style={styles.metricBox}>
                        <Text style={[styles.metricValue, isDark && styles.textDark]}>{sportData.hr_max}</Text>
                        <Text style={[styles.metricLabel, isDark && styles.labelDark]}>FC max</Text>
                      </View>
                    ) : null}
                    {sportData.sv1_hr ? (
                      <View style={styles.metricBox}>
                        <Text style={[styles.metricValue, isDark && styles.textDark]}>{sportData.sv1_hr}</Text>
                        <Text style={[styles.metricLabel, isDark && styles.labelDark]}>SV1</Text>
                      </View>
                    ) : null}
                    {sportData.sv2_hr ? (
                      <View style={styles.metricBox}>
                        <Text style={[styles.metricValue, isDark && styles.textDark]}>{sportData.sv2_hr}</Text>
                        <Text style={[styles.metricLabel, isDark && styles.labelDark]}>SV2</Text>
                      </View>
                    ) : null}
                    {'ftp' in sportData && sportData.ftp ? (
                      <View style={styles.metricBox}>
                        <Text style={[styles.metricValue, isDark && styles.textDark]}>{sportData.ftp}W</Text>
                        <Text style={[styles.metricLabel, isDark && styles.labelDark]}>FTP</Text>
                      </View>
                    ) : null}
                    {'css_pace_100m' in sportData && sportData.css_pace_100m ? (
                      <View style={styles.metricBox}>
                        <Text style={[styles.metricValue, isDark && styles.textDark]}>{formatPace(sportData.css_pace_100m)}</Text>
                        <Text style={[styles.metricLabel, isDark && styles.labelDark]}>CSS</Text>
                      </View>
                    ) : null}
                  </View>

                  {/* HR Zones */}
                  <Text style={[styles.subsectionTitle, isDark && styles.textDark]}>Zones FC</Text>
                  {renderHRZones(sportData.hr_zones)}

                  {/* Pace/Power Zones */}
                  {'pace_zones' in sportData && sportData.pace_zones && (
                    <>
                      <Text style={[styles.subsectionTitle, isDark && styles.textDark]}>Zones d'allure</Text>
                      {renderPaceZones(sportData.pace_zones)}
                    </>
                  )}
                  {'power_zones' in sportData && sportData.power_zones && (
                    <>
                      <Text style={[styles.subsectionTitle, isDark && styles.textDark]}>Zones de puissance</Text>
                      {renderHRZones(sportData.power_zones)}
                    </>
                  )}
                </View>
              )}

              {isExpanded && !sportData && (
                <View style={[styles.sportContent, isDark && styles.cardDark]}>
                  <Text style={[styles.noData, isDark && styles.labelDark]}>Aucune donnée disponible</Text>
                </View>
              )}
            </View>
          );
        })}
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
  sportHeader: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
    borderRadius: 12, borderLeftWidth: 4, padding: 16, gap: 10,
  },
  cardDark: { backgroundColor: '#1C1C1E' },
  sportIcon: { fontSize: 22 },
  sportLabel: { flex: 1, fontSize: 16, fontWeight: '700', color: '#111827' },
  chevron: { fontSize: 16, color: '#9CA3AF' },
  sportContent: { backgroundColor: '#fff', borderRadius: 12, padding: 16, marginTop: -4, gap: 12 },
  metricsRow: { flexDirection: 'row', gap: 12, flexWrap: 'wrap' },
  metricBox: {
    backgroundColor: '#F3F4F6', borderRadius: 8, padding: 12, alignItems: 'center', minWidth: 70,
  },
  metricValue: { fontSize: 18, fontWeight: '700', color: '#111827' },
  metricLabel: { fontSize: 11, color: '#6B7280', marginTop: 4 },
  subsectionTitle: { fontSize: 14, fontWeight: '700', color: '#374151', marginTop: 8 },
  zoneRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4 },
  zoneBadge: { width: 32, height: 24, borderRadius: 6, justifyContent: 'center', alignItems: 'center', marginRight: 8 },
  zoneBadgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  zoneName: { flex: 1, fontSize: 13, color: '#374151' },
  zoneRange: { fontSize: 13, color: '#6B7280', fontFamily: 'monospace' },
  noData: { fontSize: 14, color: '#9CA3AF', fontStyle: 'italic' },
});
