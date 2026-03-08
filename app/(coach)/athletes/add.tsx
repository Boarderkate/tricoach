import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  useColorScheme,
  SafeAreaView,
  Alert,
} from 'react-native';
import { useRouter } from 'expo-router';
import { useAddAthlete } from '../../../src/hooks/useAthletes';

const STRINGS = {
  title: 'Ajouter un athlète',
  placeholder: "ID ou email de l'athlète",
  invite: 'Inviter',
  cancel: 'Annuler',
  success: 'Athlète ajouté avec succès',
  error: 'Erreur',
};

export default function AddAthleteScreen() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';
  const router = useRouter();
  const [athleteId, setAthleteId] = useState('');
  const addAthlete = useAddAthlete();

  const handleInvite = async () => {
    if (!athleteId.trim()) return;
    try {
      await addAthlete.mutateAsync(athleteId.trim());
      Alert.alert(STRINGS.success);
      router.back();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Impossible d'ajouter l'athlète";
      Alert.alert(STRINGS.error, msg);
    }
  };

  return (
    <SafeAreaView style={[styles.container, isDark && styles.containerDark]}>
      <View style={styles.content}>
        <Text style={[styles.title, isDark && styles.textDark]}>{STRINGS.title}</Text>

        <TextInput
          style={[styles.input, isDark && styles.inputDark]}
          value={athleteId}
          onChangeText={setAthleteId}
          placeholder={STRINGS.placeholder}
          placeholderTextColor="#9CA3AF"
          autoCapitalize="none"
          accessibilityLabel={STRINGS.placeholder}
        />

        <TouchableOpacity
          style={[styles.inviteBtn, !athleteId.trim() && styles.btnDisabled]}
          onPress={handleInvite}
          disabled={addAthlete.isPending || !athleteId.trim()}
          accessibilityLabel={STRINGS.invite}
        >
          <Text style={styles.inviteBtnText}>
            {addAthlete.isPending ? 'Envoi...' : STRINGS.invite}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.back()} accessibilityLabel={STRINGS.cancel}>
          <Text style={styles.cancelText}>{STRINGS.cancel}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F3F4F6' },
  containerDark: { backgroundColor: '#000' },
  content: { flex: 1, justifyContent: 'center', paddingHorizontal: 24, gap: 16 },
  title: { fontSize: 24, fontWeight: '800', color: '#111827', textAlign: 'center', marginBottom: 16 },
  textDark: { color: '#F9FAFB' },
  input: {
    height: 52, borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12,
    paddingHorizontal: 16, fontSize: 16, color: '#111827', backgroundColor: '#fff',
  },
  inputDark: { borderColor: '#374151', backgroundColor: '#1F2937', color: '#F9FAFB' },
  inviteBtn: {
    height: 52, backgroundColor: '#0EA5E9', borderRadius: 12,
    justifyContent: 'center', alignItems: 'center',
  },
  btnDisabled: { opacity: 0.5 },
  inviteBtnText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  cancelText: { color: '#6B7280', fontSize: 15, textAlign: 'center', marginTop: 8 },
});
