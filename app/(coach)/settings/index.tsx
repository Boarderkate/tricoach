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
  title: 'Réglages',
  profile: 'Mon profil',
  templates: 'Gestion des templates',
  sportColors: 'Couleurs par sport',
  signOut: 'Se déconnecter',
  signOutConfirm: 'Voulez-vous vraiment vous déconnecter ?',
  cancel: 'Annuler',
  coach: 'Coach',
};

export default function SettingsScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const { profile, signOut } = useAuth();
  const router = useRouter();

  const initials = `${profile?.first_name?.charAt(0) ?? ''}${profile?.last_name?.charAt(0) ?? ''}`;

  const handleSignOut = () => {
    Alert.alert(STRINGS.signOut, STRINGS.signOutConfirm, [
      { text: STRINGS.cancel, style: 'cancel' },
      { text: STRINGS.signOut, style: 'destructive', onPress: signOut },
    ]);
  };

  const menuItems = [
    { label: STRINGS.templates, icon: '\u{1F4CB}', onPress: () => router.push('/(coach)/settings/templates') },
    { label: STRINGS.sportColors, icon: '\u{1F3A8}', onPress: () => router.push('/(coach)/settings/sport-colors') },
  ];

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.title, isDark && styles.textDark]}>{STRINGS.title}</Text>

        {/* Profile card */}
        <View style={[styles.profileCard, isDark && styles.cardDark]}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <View style={styles.profileInfo}>
            <Text style={[styles.profileName, isDark && styles.textDark]}>
              {profile?.first_name} {profile?.last_name}
            </Text>
            <View style={styles.roleBadge}>
              <Text style={styles.roleText}>{STRINGS.coach}</Text>
            </View>
          </View>
        </View>

        {/* Menu items */}
        {menuItems.map((item) => (
          <TouchableOpacity
            key={item.label}
            style={[styles.menuItem, isDark && styles.cardDark]}
            onPress={item.onPress}
            accessibilityLabel={item.label}
          >
            <Text style={styles.menuIcon}>{item.icon}</Text>
            <Text style={[styles.menuLabel, isDark && styles.textDark]}>{item.label}</Text>
            <Text style={[styles.chevron, isDark && styles.labelDark]}>{'›'}</Text>
          </TouchableOpacity>
        ))}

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
  content: { padding: 20, gap: 12 },
  title: { fontSize: 28, fontWeight: '800', color: '#111827', marginBottom: 8 },
  textDark: { color: '#F9FAFB' },
  labelDark: { color: '#9CA3AF' },
  profileCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
    borderRadius: 16, padding: 20, gap: 16,
    shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.06, shadowRadius: 8, elevation: 3,
  },
  cardDark: { backgroundColor: '#1C1C1E' },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#0EA5E9', justifyContent: 'center', alignItems: 'center' },
  avatarText: { color: '#fff', fontSize: 20, fontWeight: '700' },
  profileInfo: { flex: 1 },
  profileName: { fontSize: 18, fontWeight: '700', color: '#111827' },
  roleBadge: { marginTop: 4, alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 2, backgroundColor: '#E0F2FE', borderRadius: 99 },
  roleText: { color: '#0EA5E9', fontSize: 12, fontWeight: '600' },
  menuItem: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
    borderRadius: 12, padding: 16, gap: 12,
  },
  menuIcon: { fontSize: 20 },
  menuLabel: { flex: 1, fontSize: 16, fontWeight: '500', color: '#111827' },
  chevron: { fontSize: 20, color: '#9CA3AF' },
  signOutBtn: {
    marginTop: 16, height: 48, borderRadius: 12, borderWidth: 2, borderColor: '#EF4444',
    justifyContent: 'center', alignItems: 'center',
  },
  signOutText: { color: '#EF4444', fontSize: 16, fontWeight: '600' },
});
