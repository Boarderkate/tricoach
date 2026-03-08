import { Stack } from 'expo-router';
import { useColorScheme } from 'react-native';

export default function CalendarLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: isDark ? '#1C1C1E' : '#FFFFFF',
        },
        headerTintColor: isDark ? '#FFFFFF' : '#111827',
        headerShadowVisible: false,
      }}
    >
      <Stack.Screen
        name="index"
        options={{ title: 'Calendrier' }}
      />
      <Stack.Screen
        name="[workoutId]"
        options={{ title: 'Détails entraînement' }}
      />
    </Stack>
  );
}
