import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  useColorScheme,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuth } from '../../../src/hooks/useAuth';

const STRINGS = {
  title: 'Mon Profil',
  physiology: 'Données physiologiques',
  physiologyDesc: 'Zones FC, allure, puissance',
  connections: 'Applications connectées',
  connectionsDesc: 'Garmin, Strava, Polar...',
  signOut: 'Se déconnecter',
  signOutConfirm: 'Voulez-vous vraiment vous déconnecter ?',
  cancel: 'Annuler',
  athlete: 'Athlète',
};

export default function ProfileScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { profile, signOut } = useAuth();
  const router = useRouter();

  const initials = profile
    ? `${profile.first_name?.charAt(0) ?? ''}${profile.last_name?.charAt(0) ?? ''}`
    : '?';

  const handleSignOut = () => {
    Alert.alert(STRINGS.signOut, STRINGS.signOutConfirm, [
      { text: STRINGS.cancel, style: 'cancel' },
      { text: STRINGS.signOut, style: 'destructive', onPress: signOut },
    ]);
  };

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, isDark && styles.textDark]}>{STRINGS.title}</Text>

        {/* Avatar & Info */}
        <View style={styles.profileHeader}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <Text style={[styles.name, isDark && styles.textDark]}>
            {profile?.first_name} {profile?.last_name}
          </Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>{STRINGS.athlete}</Text>
          </View>
        </View>

        {/* Navigation Cards */}
        <TouchableOpacity
          style={[styles.navCard, isDark && styles.cardDark]}
          onPress={() => router.push('/(athlete)/profile/physiology')}
          accessibilityLabel={STRINGS.physiology}
        >
          <Text style={styles.navIcon}>{'\u{1FA7A}'}</Text>
          <View style={styles.navInfo}>
            <Text style={[styles.navTitle, isDark && styles.textDark]}>{STRINGS.physiology}</Text>
            <Text style={[styles.navDesc, isDark && styles.labelDark]}>{STRINGS.physiologyDesc}</Text>
          </View>
          <Text style={[styles.chevron, isDark && styles.labelDark]}>{'›'}</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.navCard, isDark && styles.cardDark]}
          onPress={() => router.push('/(athlete)/profile/connections')}
          accessibilityLabel={STRINGS.connections}
        >
          <Text style={styles.navIcon}>{'\u{1F517}'}</Text>
          <View style={styles.navInfo}>
            <Text style={[styles.navTitle, isDark && styles.textDark]}>{STRINGS.connections}</Text>
            <Text style={[styles.navDesc, isDark && styles.labelDark]}>{STRINGS.connectionsDesc}</Text>
          </View>
          <Text style={[styles.chevron, isDark && styles.labelDark]}>{'›'}</Text>
        </TouchableOpacity>

        {/* Sign Out */}
        <TouchableOpacity style={styles.signOutBtn} onPress={handleSignOut} accessibilityLabel={STRINGS.signOut}>
          <Text style={styles.signOutText}>{STRINGS.signOut}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  containerDark: { backgroundColor: '#000' },
  content: { padding: 20, gap: 16 },
  title: { fontSize: 28, fontWeight: '800', color: '#111827' },
  textDark: { color: '#F9FAFB' },
  labelDark: { color: '#9CA3AF' },
  profileHeader: { alignItems: 'center', paddingVertical: 24 },
  avatar: {
    width: 80, height: 80, borderRadius: 40, backgroundColor: '#0EA5E9',
    justifyContent: 'center', alignItems: 'center', marginBottom: 12,
  },
  avatarText: { color: '#fff', fontSize: 28, fontWeight: '700' },
  name: { fontSize: 22, fontWeight: '700', color: '#111827' },
  roleBadge: {
    marginTop: 8, paddingHorizontal: 12, paddingVertical: 4,
    backgroundColor: '#E0F2FE', borderRadius: 99,
  },
  roleText: { color: '#0EA5E9', fontSize: 13, fontWeight: '600' },
  navCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
    borderRadius: 16, padding: 16, gap: 12,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  cardDark: { backgroundColor: '#1C1C1E' },
  navIcon: { fontSize: 24 },
  navInfo: { flex: 1 },
  navTitle: { fontSize: 16, fontWeight: '600', color: '#111827' },
  navDesc: { fontSize: 13, color: '#6B7280', marginTop: 2 },
  chevron: { fontSize: 24, color: '#9CA3AF' },
  signOutBtn: {
    marginTop: 16, height: 48, borderRadius: 12, borderWidth: 2, borderColor: '#EF4444',
    justifyContent: 'center', alignItems: 'center',
  },
  signOutText: { color: '#EF4444', fontSize: 16, fontWeight: '600' },
});
