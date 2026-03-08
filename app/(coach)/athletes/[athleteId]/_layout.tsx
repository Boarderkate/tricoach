import { Stack } from 'expo-router';

export default function AthleteDetailLayout() {
  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="calendar" />
      <Stack.Screen name="assign" options={{ presentation: 'modal' }} />
    </Stack>
  );
}
