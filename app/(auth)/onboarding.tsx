import { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  useColorScheme,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAuthStore } from '../../src/stores/authStore';

const STRINGS = {
  title: 'Bienvenue sur TriCoach',
  subtitle: 'Choisissez votre profil pour commencer',
  coach: 'Coach',
  coachDesc: 'Créez des entraînements et suivez vos athlètes',
  athlete: 'Athlète',
  athleteDesc: 'Suivez votre programme et progressez',
  continueButton: 'Continuer',
};

export default function OnboardingScreen() {
  const [selectedRole, setSelectedRole] = useState<'coach' | 'athlete' | null>(null);
  const router = useRouter();
  const setIsOnboarded = useAuthStore((s) => s.setIsOnboarded);
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const handleContinue = () => {
    if (!selectedRole) return;
    setIsOnboarded(true);
    if (selectedRole === 'coach') {
      router.replace('/(coach)/athletes');
    } else {
      router.replace('/(athlete)/calendar');
    }
  };

  return (
    <View style={[styles.container, isDark && styles.containerDark]}>
      <View style={styles.content}>
        <Text style={[styles.title, isDark && styles.textDark]}>
          {STRINGS.title}
        </Text>
        <Text style={[styles.subtitle, isDark && styles.subtitleDark]}>
          {STRINGS.subtitle}
        </Text>

        <View style={styles.cards}>
          <TouchableOpacity
            style={[
              styles.card,
              isDark && styles.cardDark,
              selectedRole === 'coach' && styles.cardSelected,
            ]}
            onPress={() => setSelectedRole('coach')}
            accessibilityLabel={STRINGS.coach}
          >
            <Text style={styles.cardIcon}>{'🏋️'}</Text>
            <Text style={[styles.cardTitle, isDark && styles.textDark]}>
              {STRINGS.coach}
            </Text>
            <Text style={[styles.cardDesc, isDark && styles.subtitleDark]}>
              {STRINGS.coachDesc}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.card,
              isDark && styles.cardDark,
              selectedRole === 'athlete' && styles.cardSelected,
            ]}
            onPress={() => setSelectedRole('athlete')}
            accessibilityLabel={STRINGS.athlete}
          >
            <Text style={styles.cardIcon}>{'🏊'}</Text>
            <Text style={[styles.cardTitle, isDark && styles.textDark]}>
              {STRINGS.athlete}
            </Text>
            <Text style={[styles.cardDesc, isDark && styles.subtitleDark]}>
              {STRINGS.athleteDesc}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.button, !selectedRole && styles.buttonDisabled]}
          onPress={handleContinue}
          disabled={!selectedRole}
          accessibilityLabel={STRINGS.continueButton}
        >
          <Text style={styles.buttonText}>{STRINGS.continueButton}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  containerDark: { backgroundColor: '#000' },
  content: { flex: 1, justifyContent: 'center', paddingHorizontal: 24 },
  title: { fontSize: 28, fontWeight: '800', color: '#111827', textAlign: 'center', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#6B7280', textAlign: 'center', marginBottom: 48 },
  textDark: { color: '#F9FAFB' },
  subtitleDark: { color: '#9CA3AF' },
  cards: { gap: 16, marginBottom: 32 },
  card: {
    padding: 24, borderRadius: 16, borderWidth: 2, borderColor: '#E5E7EB',
    backgroundColor: '#fff', alignItems: 'center',
  },
  cardDark: { backgroundColor: '#1C1C1E', borderColor: '#374151' },
  cardSelected: { borderColor: '#0EA5E9', backgroundColor: '#E0F2FE' },
  cardIcon: { fontSize: 40, marginBottom: 12 },
  cardTitle: { fontSize: 20, fontWeight: '700', color: '#111827', marginBottom: 4 },
  cardDesc: { fontSize: 14, color: '#6B7280', textAlign: 'center' },
  button: {
    height: 52, backgroundColor: '#0EA5E9', borderRadius: 12,
    justifyContent: 'center', alignItems: 'center',
  },
  buttonDisabled: { opacity: 0.4 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
});
