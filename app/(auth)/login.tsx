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
} from 'react-native';
import { useRouter, Link } from 'expo-router';
import { useAuth } from '../../src/hooks/useAuth';

const STRINGS = {
  title: 'TriCoach',
  subtitle: 'Votre coaching triathlon personnalisé',
  emailPlaceholder: 'Email',
  passwordPlaceholder: 'Mot de passe',
  loginButton: 'Se connecter',
  noAccount: "Pas encore de compte ?",
  register: "S'inscrire",
  errorTitle: 'Erreur',
  errorMessage: 'Email ou mot de passe incorrect',
};

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn } = useAuth();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  const handleLogin = async () => {
    if (!email || !password) return;
    setLoading(true);
    try {
      await signIn(email, password);
      router.replace('/');
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : STRINGS.errorMessage;
      if (Platform.OS === 'web') {
        window.alert(`${STRINGS.errorTitle}: ${message}`);
      } else {
        Alert.alert(STRINGS.errorTitle, message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={[styles.container, isDark && styles.containerDark]}
    >
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={[styles.title, isDark && styles.textDark]}>
            {STRINGS.title}
          </Text>
          <Text style={[styles.subtitle, isDark && styles.subtitleDark]}>
            {STRINGS.subtitle}
          </Text>
        </View>

        <View style={styles.form}>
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

          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={loading || !email || !password}
            accessibilityLabel={STRINGS.loginButton}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>{STRINGS.loginButton}</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.footer}>
          <Text style={[styles.footerText, isDark && styles.subtitleDark]}>
            {STRINGS.noAccount}{' '}
          </Text>
          <Link href="/(auth)/register" asChild>
            <TouchableOpacity accessibilityLabel={STRINGS.register}>
              <Text style={styles.link}>{STRINGS.register}</Text>
            </TouchableOpacity>
          </Link>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  containerDark: {
    backgroundColor: '#000',
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 48,
  },
  title: {
    fontSize: 36,
    fontWeight: '800',
    color: '#0EA5E9',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#6B7280',
  },
  subtitleDark: {
    color: '#9CA3AF',
  },
  textDark: {
    color: '#F9FAFB',
  },
  form: {
    gap: 16,
  },
  input: {
    height: 52,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    borderRadius: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#111827',
    backgroundColor: '#F9FAFB',
  },
  inputDark: {
    borderColor: '#374151',
    backgroundColor: '#1F2937',
    color: '#F9FAFB',
  },
  button: {
    height: 52,
    backgroundColor: '#0EA5E9',
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 24,
  },
  footerText: {
    color: '#6B7280',
    fontSize: 14,
  },
  link: {
    color: '#0EA5E9',
    fontSize: 14,
    fontWeight: '600',
  },
});
