import { useEffect } from 'react';
import { useRouter } from 'expo-router';
import { View, ActivityIndicator } from 'react-native';
import { useAuth } from '../src/hooks/useAuth';

export default function Index() {
  const router = useRouter();
  const { isAuthenticated, isLoading, profile } = useAuth();

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated) {
      router.replace('/(auth)/login');
      return;
    }

    if (!profile) {
      router.replace('/(auth)/onboarding');
      return;
    }

    if (profile.role === 'coach') {
      router.replace('/(coach)/athletes');
    } else {
      router.replace('/(athlete)/calendar');
    }
  }, [isLoading, isAuthenticated, profile, router]);

  return (
    <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' }}>
      <ActivityIndicator size="large" color="#0EA5E9" />
    </View>
  );
}
