import { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
  StyleSheet,
  useColorScheme,
  ScrollView,
} from 'react-native';
import { useRouter, Link } from 'expo-router';
import { useAuth } from '../../src/hooks/useAuth';

type UserRole = 'coach' | 'athlete';

const STRINGS = {
  title: 'Créer un compte',
  firstNamePlaceholder: 'Prénom',
  lastNamePlaceholder: 'Nom',
  emailPlaceholder: 'Email',
  passwordPlaceholder: 'Mot de passe',
  roleLabel: 'Je suis...',
  coach: 'Coach',
  athlete: 'Athlète',
  registerButton: "S'inscrire",
  hasAccount: 'Déjà un compte ?',
  login: 'Se connecter',
  errorTitle: 'Erreur',
};

export default function RegisterScreen() {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('athlete');
  const [loading, setLoading] = useState(false);
  const { signUp } = useAuth();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const handleRegister = async () => {
    if (!firstName || !lastName || !email || !password) return;
    setLoading(true);
    try {
      await signUp(email, password, {
        role,
        first_name: firstName,
        last_name: lastName,
      });
      router.replace('/');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Erreur lors de l'inscription";
      if (Platform.OS === 'web') {
        window.alert(`${STRINGS.errorTitle}: ${message}`);
      } else {
        Alert.alert(STRINGS.errorTitle, message);
      }
    } finally {
      setLoading(false);
    }
  };

  const isValid = firstName && lastName && email && password;

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, isDark && styles.containerDark]}
    >
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={[styles.title, isDark && styles.textDark]}>
          {STRINGS.title}
        </Text>

        <View style={styles.form}>
          <View style={styles.row}>
            <TextInput
              style={[styles.input, styles.halfInput, isDark && styles.inputDark]}
              placeholder={STRINGS.firstNamePlaceholder}
              placeholderTextColor={isDark ? '#9CA3AF' : '#6B7280'}
              value={firstName}
              onChangeText={setFirstName}
              accessibilityLabel={STRINGS.firstNamePlaceholder}
            />
            <TextInput
              style={[styles.input, styles.halfInput, isDark && styles.inputDark]}
              placeholder={STRINGS.lastNamePlaceholder}
              placeholderTextColor={isDark ? '#9CA3AF' : '#6B7280'}
              value={lastName}
              onChangeText={setLastName}
              accessibilityLabel={STRINGS.lastNamePlaceholder}
            />
          </View>

          <TextInput
            style={[styles.input, isDark && styles.inputDark]}
            placeholder={STRINGS.emailPlaceholder}
            placeholderTextColor={isDark ? '#9CA3AF' : '#6B7280'}
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            accessibilityLabel={STRINGS.emailPlaceholder}
          />

          <TextInput
            style={[styles.input, isDark && styles.inputDark]}
            placeholder={STRINGS.passwordPlaceholder}
            placeholderTextColor={isDark ? '#9CA3AF' : '#6B7280'}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            accessibilityLabel={STRINGS.passwordPlaceholder}
          />

          <Text style={[styles.roleLabel, isDark && styles.subtitleDark]}>
            {STRINGS.roleLabel}
          </Text>
          <View style={styles.roleRow}>
            <TouchableOpacity
              style={[
                styles.roleButton,
                role === 'athlete' && styles.roleSelected,
                isDark && styles.roleButtonDark,
              ]}
              onPress={() => setRole('athlete')}
              accessibilityLabel={STRINGS.athlete}
            >
              <Text
                style={[
                  styles.roleText,
                  role === 'athlete' && styles.roleTextSelected,
                ]}
              >
                {STRINGS.athlete}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.roleButton,
                role === 'coach' && styles.roleSelected,
                isDark && styles.roleButtonDark,
              ]}
              onPress={() => setRole('coach')}
              accessibilityLabel={STRINGS.coach}
            >
              <Text
                style={[
                  styles.roleText,
                  role === 'coach' && styles.roleTextSelected,
                ]}
              >
                {STRINGS.coach}
              </Text>
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            style={[styles.button, !isValid && styles.buttonDisabled]}
            onPress={handleRegister}
            disabled={loading || !isValid}
            accessibilityLabel={STRINGS.registerButton}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>{STRINGS.registerButton}</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={[styles.footerText, isDark && styles.subtitleDark]}>
            {STRINGS.hasAccount}{' '}
          </Text>
          <Link href="/(auth)/login" asChild>
            <TouchableOpacity accessibilityLabel={STRINGS.login}>
              <Text style={styles.link}>{STRINGS.login}</Text>
            </TouchableOpacity>
          </Link>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  containerDark: { backgroundColor: '#000' },
  content: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 48 },
  title: { fontSize: 28, fontWeight: '800', color: '#111827', marginBottom: 32, textAlign: 'center' },
  textDark: { color: '#F9FAFB' },
  subtitleDark: { color: '#9CA3AF' },
  form: { gap: 16 },
  row: { flexDirection: 'row', gap: 12 },
  input: {
    height: 52, borderWidth: 1, borderColor: '#E5E7EB', borderRadius: 12,
    paddingHorizontal: 16, fontSize: 16, color: '#111827', backgroundColor: '#F9FAFB',
  },
  inputDark: { borderColor: '#374151', backgroundColor: '#1F2937', color: '#F9FAFB' },
  halfInput: { flex: 1 },
  roleLabel: { fontSize: 14, color: '#6B7280', marginTop: 8 },
  roleRow: { flexDirection: 'row', gap: 12 },
  roleButton: {
    flex: 1, height: 48, borderWidth: 2, borderColor: '#E5E7EB', borderRadius: 12,
    justifyContent: 'center', alignItems: 'center',
  },
  roleButtonDark: { borderColor: '#374151' },
  roleSelected: { borderColor: '#0EA5E9', backgroundColor: '#E0F2FE' },
  roleText: { fontSize: 16, fontWeight: '600', color: '#6B7280' },
  roleTextSelected: { color: '#0EA5E9' },
  button: {
    height: 52, backgroundColor: '#0EA5E9', borderRadius: 12,
    justifyContent: 'center', alignItems: 'center', marginTop: 8,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
  footerText: { color: '#6B7280', fontSize: 14 },
  link: { color: '#0EA5E9', fontSize: 14, fontWeight: '600' },
});
